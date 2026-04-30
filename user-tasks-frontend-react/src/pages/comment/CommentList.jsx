import React, { useState, useEffect } from 'react';
import { connect } from 'react-redux';
import http from '../../http-common';


const CommentList = ({ taskId, user }) => {

    const [comments,    setComments]    = useState([]);
    const [newContent,  setNewContent]  = useState('');
    const [editingId,   setEditingId]   = useState(null);
    const [editContent, setEditContent] = useState('');
    const [error,       setError]       = useState('');

    useEffect(() => {
        if (taskId) {
            loadComments();
        }
    }, [taskId]);

    const loadComments = () => {

        http.get(`/comments/taskId=${taskId}`)
            .then(response => setComments(response.data))
            .catch(e => {
                console.error(e);
                setError('Не удалось загрузить комментарии');
            });
    };

    const handleAddComment = (e) => {
        e.preventDefault();
        if (!newContent.trim()) return;

        http.post('/addComment', {
            task_id: taskId,
            user_id: user.id,
            content: newContent.trim()
        })
            .then(response => {

                setComments(prev => [...prev, response.data]);
                setNewContent('');
            })
            .catch(e => {
                console.error(e);
                setError('Не удалось добавить комментарий');
            });
    };


    const handleStartEdit = (comment) => {
        setEditingId(comment.id);
        setEditContent(comment.content);
    };

    const handleSaveEdit = (commentId) => {
        if (!editContent.trim()) return;

        http.post(`/updateComment/${commentId}`, {
            content: editContent.trim()
        })
            .then(response => {

                setComments(prev =>
                    prev.map(c => c.id === commentId ? response.data : c)
                );
                setEditingId(null);
            })
            .catch(e => {
                console.error(e);
                setError('Не удалось обновить комментарий');
            });
    };

    const handleCancelEdit = () => {
        setEditingId(null);
        setEditContent('');
    };


    const handleDelete = (commentId) => {
        if (!window.confirm('Удалить комментарий?')) return;


        http.post(`/deleteComment/${commentId}`)
            .then(() => {

                setComments(prev => prev.filter(c => c.id !== commentId));
            })
            .catch(e => {
                console.error(e);
                setError('Не удалось удалить комментарий');
            });
    };


    const formatDate = (timestamp) => {
        if (!timestamp) return '';
        const d = new Date(timestamp);
        return d.toLocaleDateString('ru-RU') + ' ' + d.toLocaleTimeString('ru-RU', {
            hour: '2-digit', minute: '2-digit'
        });
    };

    return (
        <div className="mt-4">
            <h5>Комментарии ({comments.length})</h5>
            <hr />

            {error && (
                <div className="alert alert-danger alert-dismissible">
                    {error}
                    <button
                        type="button"
                        className="btn-close"
                        onClick={() => setError('')}
                    />
                </div>
            )}


            {comments.length === 0
                ? <p className="text-muted">Комментариев пока нет. Будьте первым!</p>
                : comments.map(comment => (
                    <div key={comment.id} className="card mb-2">
                        <div className="card-body py-2">

                            <div className="d-flex justify-content-between align-items-center mb-1">
                                <strong className="text-primary">{comment.username}</strong>
                                <small className="text-muted">{formatDate(comment.timestamp)}</small>
                            </div>

                            {editingId === comment.id ? (
                                <div>
                                    <textarea
                                        className="form-control mb-2"
                                        rows={3}
                                        value={editContent}
                                        onChange={e => setEditContent(e.target.value)}
                                    />
                                    <button
                                        className="btn btn-success btn-sm me-2"
                                        onClick={() => handleSaveEdit(comment.id)}
                                    >
                                        Сохранить
                                    </button>
                                    <button
                                        className="btn btn-secondary btn-sm"
                                        onClick={handleCancelEdit}
                                    >
                                        Отмена
                                    </button>
                                </div>
                            ) : (

                                <div>
                                    <p className="mb-1" style={{ whiteSpace: 'pre-wrap' }}>
                                        {comment.content}
                                    </p>

                                    {user && user.id === comment.user_id && (
                                        <div className="mt-1">
                                            <button
                                                className="btn btn-outline-primary btn-sm me-2"
                                                onClick={() => handleStartEdit(comment)}
                                            >
                                                Изменить
                                            </button>
                                            <button
                                                className="btn btn-outline-danger btn-sm"
                                                onClick={() => handleDelete(comment.id)}
                                            >
                                                Удалить
                                            </button>
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>
                    </div>
                ))
            }

            {user ? (
                <form onSubmit={handleAddComment} className="mt-3">
                    <div className="mb-2">
                        <label className="form-label fw-bold">Написать комментарий</label>
                        <textarea
                            className="form-control"
                            rows={3}
                            placeholder="Введите комментарий..."
                            value={newContent}
                            // onChange обновляет состояние при каждом нажатии клавиши
                            onChange={e => setNewContent(e.target.value)}
                        />
                    </div>
                    <button
                        type="submit"
                        className="btn btn-primary"
                        disabled={!newContent.trim()}
                    >
                        Отправить
                    </button>
                </form>
            ) : (
                <p className="text-muted mt-2">
                    <em>Войдите в систему, чтобы оставлять комментарии.</em>
                </p>
            )}
        </div>
    );
};


function mapStateToProps(state) {
    const { user } = state.auth;
    return { user };
}

export default connect(mapStateToProps)(CommentList);
