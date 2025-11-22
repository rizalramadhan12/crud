import React, { useState, useEffect } from "react";
import { Container, Table, Button, Alert, Modal, Form } from "react-bootstrap";
import { Link } from "react-router-dom";
import itemService from "../services/itemService";

const ItemList = () => {
    const [items, setItems] = useState([]);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [loading, setLoading] = useState(true);
    
    // Modal states
    const [showModal, setShowModal] = useState(false);
    const [modalMode, setModalMode] = useState('create'); // 'create' or 'edit'
    const [currentItem, setCurrentItem] = useState({ id: null, name: '', stock: 0 });
    
    // Delete confirmation modal
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [itemToDelete, setItemToDelete] = useState(null);

    useEffect(() => {
        fetchItems();
    }, []);

    const fetchItems = async () => {
        try {
            setLoading(true);
            const data = await itemService.getAllItems();
            setItems(data);
            setError('');
        } catch (err) {
            setError(err.response?.data?.message || 'Gagal mengambil data item');
        } finally {
            setLoading(false);
        }
    };

    const handleShowModal = (mode, item = { id: null, name: '', stock: 0 }) => {
        setModalMode(mode);
        setCurrentItem(item);
        setShowModal(true);
    };

    const handleCloseModal = () => {
        setShowModal(false);
        setCurrentItem({ id: null, name: '', stock: 0 });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setSuccess('');

        try {
            if (modalMode === 'create') {
                await itemService.createItem(currentItem);
                setSuccess('Item berhasil ditambahkan');
            } else {
                await itemService.updateItem(currentItem.id, currentItem);
                setSuccess('Item berhasil diupdate');
            }
            handleCloseModal();
            fetchItems();
            setTimeout(() => setSuccess(''), 3000);
        } catch (err) {
            setError(err.response?.data?.message || 'Gagal menyimpan item');
        }
    };

    const handleDeleteClick = (item) => {
        setItemToDelete(item);
        setShowDeleteModal(true);
    };

    const handleDeleteConfirm = async () => {
        try {
            await itemService.deleteItem(itemToDelete.id);
            setSuccess('Item berhasil dihapus');
            setShowDeleteModal(false);
            fetchItems();
            setTimeout(() => setSuccess(''), 3000);
        } catch (err) {
            setError(err.response?.data?.message || 'Gagal menghapus item');
            setShowDeleteModal(false);
        }
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setCurrentItem({
            ...currentItem,
            [name]: name === 'stock' ? parseInt(value) || 0 : value
        });
    };

    if (loading) {
        return <Container className="mt-5"><div className="text-center">Loading...</div></Container>;
    }

    return (
        <Container className="mt-5">
            <div className="d-flex justify-content-between align-items-center mb-4">
                <h1>Daftar Item</h1>
                <Button variant="primary" onClick={() => handleShowModal('create')}>
                    Tambah Item Baru
                </Button>
            </div>

            {error && <Alert variant="danger" dismissible onClose={() => setError('')}>{error}</Alert>}
            {success && <Alert variant="success" dismissible onClose={() => setSuccess('')}>{success}</Alert>}

            <Table striped bordered hover responsive>
                <thead>
                    <tr>
                        <th>#</th>
                        <th>Nama Item</th>
                        <th>Stock</th>
                        <th>Aksi</th>
                    </tr>
                </thead>
                <tbody>
                    {items.length === 0 ? (
                        <tr>
                            <td colSpan="4" className="text-center">Tidak ada data item</td>
                        </tr>
                    ) : (
                        items.map((item, index) => (
                            <tr key={item.id}>
                                <td>{index + 1}</td>
                                <td>{item.name}</td>
                                <td>{item.stock}</td>
                                <td>
                                    <Button 
                                        variant="warning" 
                                        size="sm" 
                                        className="me-2"
                                        onClick={() => handleShowModal('edit', item)}
                                    >
                                        Edit
                                    </Button>
                                    <Button 
                                        variant="danger" 
                                        size="sm"
                                        onClick={() => handleDeleteClick(item)}
                                    >
                                        Hapus
                                    </Button>
                                </td>
                            </tr>
                        ))
                    )}
                </tbody>
            </Table>

            {/* Modal Create/Edit */}
            <Modal show={showModal} onHide={handleCloseModal}>
                <Modal.Header closeButton>
                    <Modal.Title>
                        {modalMode === 'create' ? 'Tambah Item Baru' : 'Edit Item'}
                    </Modal.Title>
                </Modal.Header>
                <Form onSubmit={handleSubmit}>
                    <Modal.Body>
                        <Form.Group className="mb-3">
                            <Form.Label>Nama Item</Form.Label>
                            <Form.Control
                                type="text"
                                name="name"
                                value={currentItem.name}
                                onChange={handleChange}
                                required
                                placeholder="Masukkan nama item"
                            />
                        </Form.Group>
                        <Form.Group className="mb-3">
                            <Form.Label>Stock</Form.Label>
                            <Form.Control
                                type="number"
                                name="stock"
                                value={currentItem.stock}
                                onChange={handleChange}
                                required
                                min="0"
                                placeholder="Masukkan jumlah stock"
                            />
                        </Form.Group>
                    </Modal.Body>
                    <Modal.Footer>
                        <Button variant="secondary" onClick={handleCloseModal}>
                            Batal
                        </Button>
                        <Button variant="primary" type="submit">
                            {modalMode === 'create' ? 'Tambah' : 'Update'}
                        </Button>
                    </Modal.Footer>
                </Form>
            </Modal>

            {/* Modal Delete Confirmation */}
            <Modal show={showDeleteModal} onHide={() => setShowDeleteModal(false)}>
                <Modal.Header closeButton>
                    <Modal.Title>Konfirmasi Hapus</Modal.Title>
                </Modal.Header>
                <Modal.Body>
                    Apakah Anda yakin ingin menghapus item "{itemToDelete?.name}"?
                </Modal.Body>
                <Modal.Footer>
                    <Button variant="secondary" onClick={() => setShowDeleteModal(false)}>
                        Batal
                    </Button>
                    <Button variant="danger" onClick={handleDeleteConfirm}>
                        Hapus
                    </Button>
                </Modal.Footer>
            </Modal>
        </Container>
    );
};

export default ItemList;