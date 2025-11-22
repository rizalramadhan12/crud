const { Item } = require('../models');

// GET ALL ITEMS
exports.getAllItems = async (req, res) => {
    try {
        const items = await Item.findAll({
            order: [['createdAt', 'DESC']]
        });
        res.status(200).json(items);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// GET SINGLE ITEM
exports.getItemById = async (req, res) => {
    try {
        const item = await Item.findByPk(req.params.id);
        
        if (!item) {
            return res.status(404).json({ message: 'Item tidak ditemukan' });
        }

        res.status(200).json(item);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// CREATE ITEM
exports.createItem = async (req, res) => {
    try {
        const { name, stock } = req.body;

        if (!name || stock === undefined) {
            return res.status(400).json({ message: 'Nama dan stock wajib diisi' });
        }

        const item = await Item.create({
            name,
            stock
        });

        res.status(201).json(item);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// UPDATE ITEM
exports.updateItem = async (req, res) => {
    try {
        const { name, stock } = req.body;
        const item = await Item.findByPk(req.params.id);

        if (!item) {
            return res.status(404).json({ message: 'Item tidak ditemukan' });
        }

        await item.update({
            name: name || item.name,
            stock: stock !== undefined ? stock : item.stock
        });

        res.status(200).json(item);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// DELETE ITEM
exports.deleteItem = async (req, res) => {
    try {
        const item = await Item.findByPk(req.params.id);

        if (!item) {
            return res.status(404).json({ message: 'Item tidak ditemukan' });
        }

        await item.destroy();
        res.status(200).json({ message: 'Item berhasil dihapus' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};