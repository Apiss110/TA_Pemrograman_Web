import db from "../config/Database.js";
import Menu from "../models/MenuModel.js";
import Resep from "../models/ResepModel.js";
import Bahan from "../models/BahanModel.js";
import Penjualan from "../models/PenjualanModel.js";
import PenjualanDetail from "../models/PenjualanDetailModel.js";
import StokTransaksi from "../models/StokTransaksiModel.js";

export const createPenjualan = async (req, res) => {
  const t = await db.transaction();

  try {
    const { items } = req.body;

    if (!items || items.length === 0) {
      throw new Error("Item penjualan kosong");
    }

    const penjualan = await Penjualan.create(
      { total_harga: 0 },
      { transaction: t }
    );

    let totalHarga = 0;

    for (const item of items) {
      const { menu_id, qty } = item;

      if (qty <= 0) {
        throw new Error("Qty tidak valid");
      }

      const menu = await Menu.findByPk(menu_id, { transaction: t });
      if (!menu || !menu.is_active) {
        throw new Error("Menu tidak tersedia");
      }

      const resepList = await Resep.findAll({
        where: { menu_id },
        transaction: t
      });

      if (resepList.length === 0) {
        throw new Error(`Menu ${menu.nama_menu} belum punya resep`);
      }

      for (const resep of resepList) {
        const bahan = await Bahan.findByPk(resep.bahan_id, {
          transaction: t,
          lock: t.LOCK.UPDATE
        });

        const kebutuhan = resep.jumlah * qty;

        if (bahan.stok < kebutuhan) {
          throw new Error(`Stok ${bahan.nama_bahan} tidak mencukupi`);
        }

        bahan.stok -= kebutuhan;
        await bahan.save({ transaction: t });

        await StokTransaksi.create(
          {
            bahan_id: bahan.id,
            tipe: "KELUAR",
            jumlah: kebutuhan,
            keterangan: `Penjualan ${menu.nama_menu}`
          },
          { transaction: t }
        );
      }

      await PenjualanDetail.create(
        {
          penjualan_id: penjualan.id,
          menu_id,
          qty,
          harga: menu.harga
        },
        { transaction: t }
      );

      totalHarga += menu.harga * qty;
    }

    penjualan.total_harga = totalHarga;
    await penjualan.save({ transaction: t });

    await t.commit();

    res.status(201).json({
      message: "Penjualan berhasil",
      total: totalHarga
    });

  } catch (error) {
    await t.rollback();
    res.status(400).json({ error: error.message });
  }
};
