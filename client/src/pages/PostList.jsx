import React, { useState, useEffect } from "react";
import { Container, Table, Button, Alert, Modal, Form } from "react-bootstrap";
import postService from "../services/postService";

const PostList = () => {
    const [posts, setPosts] = useState([]);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [loading, setLoading] = useState(true);
    
    // Modal states
    const [showModal, setShowModal] = useState(false);
    const [modalMode, setModalMode] = useState('create');
    const [currentPost, setCurrentPost] = useState({ id: null, title: '', content: '' });
    
    // Delete confirmation modal
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [postToDelete, setPostToDelete] = useState(null);

    useEffect(() => {
        fetchPosts();
    }, []);

    const fetchPosts = async () => {
        try {
            setLoading(true);
            const data = await postService.getAllPosts();
            setPosts(data);
            setError('');
        } catch (err) {
            setError(err.response?.data?.message || 'Gagal mengambil data post');
        } finally {
            setLoading(false);
        }
    };

    const handleShowModal = (mode, post = { id: null, title: '', content: '' }) => {
        setModalMode(mode);
        setCurrentPost(post);
        setShowModal(true);
    };

    const handleCloseModal = () => {
        setShowModal(false);
        setCurrentPost({ id: null, title: '', content: '' });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setSuccess('');

        try {
            if (modalMode === 'create') {
                await postService.createPost(currentPost);
                setSuccess('Post berhasil ditambahkan');
            } else {
                await postService.updatePost(currentPost.id, currentPost);
                setSuccess('Post berhasil diupdate');
            }
            handleCloseModal();
            fetchPosts();
            setTimeout(() => setSuccess(''), 3000);
        } catch (err) {
            setError(err.response?.data?.message || 'Gagal menyimpan post');
        }
    };

    const handleDeleteClick = (post) => {
        setPostToDelete(post);
        setShowDeleteModal(true);
    };

    const handleDeleteConfirm = async () => {
        try {
            await postService.deletePost(postToDelete.id);
            setSuccess('Post berhasil dihapus');
            setShowDeleteModal(false);
            fetchPosts();
            setTimeout(() => setSuccess(''), 3000);
        } catch (err) {
            setError(err.response?.data?.message || 'Gagal menghapus post');
            setShowDeleteModal(false);
        }
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setCurrentPost({
            ...currentPost,
            [name]: value
        });
    };

    if (loading) {
        return <Container className="mt-5"><div className="text-center">Loading...</div></Container>;
    }

    return (
        <Container className="mt-5">
            <div className="d-flex justify-content-between align-items-center mb-4">
                <h1>Daftar Post</h1>
                <Button variant="primary" onClick={() => handleShowModal('create')}>
                    Tambah Post Baru
                </Button>
            </div>

            {error && <Alert variant="danger" dismissible onClose={() => setError('')}>{error}</Alert>}
            {success && <Alert variant="success" dismissible onClose={() => setSuccess('')}>{success}</Alert>}

            <Table striped bordered hover responsive>
                <thead>
                    <tr>
                        <th>#</th>
                        <th>Title</th>
                        <th>Content</th>
                        <th>Aksi</th>
                    </tr>
                </thead>
                <tbody>
                    {posts.length === 0 ? (
                        <tr>
                            <td colSpan="4" className="text-center">Tidak ada data post</td>
                        </tr>
                    ) : (
                        posts.map((post, index) => (
                            <tr key={post.id}>
                                <td>{index + 1}</td>
                                <td>{post.title}</td>
                                <td>{post.content.substring(0, 100)}...</td>
                                <td>
                                    <Button 
                                        variant="warning" 
                                        size="sm" 
                                        className="me-2"
                                        onClick={() => handleShowModal('edit', post)}
                                    >
                                        Edit
                                    </Button>
                                    <Button 
                                        variant="danger" 
                                        size="sm"
                                        onClick={() => handleDeleteClick(post)}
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
            <Modal show={showModal} onHide={handleCloseModal} size="lg">
                <Modal.Header closeButton>
                    <Modal.Title>
                        {modalMode === 'create' ? 'Tambah Post Baru' : 'Edit Post'}
                    </Modal.Title>
                </Modal.Header>
                <Form onSubmit={handleSubmit}>
                    <Modal.Body>
                        <Form.Group className="mb-3">
                            <Form.Label>Title</Form.Label>
                            <Form.Control
                                type="text"
                                name="title"
                                value={currentPost.title}
                                onChange={handleChange}
                                required
                                placeholder="Masukkan title post"
                            />
                        </Form.Group>
                        <Form.Group className="mb-3">
                            <Form.Label>Content</Form.Label>
                            <Form.Control
                                as="textarea"
                                rows={5}
                                name="content"
                                value={currentPost.content}
                                onChange={handleChange}
                                required
                                placeholder="Masukkan content post"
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
                    Apakah Anda yakin ingin menghapus post "{postToDelete?.title}"?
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

export default PostList;