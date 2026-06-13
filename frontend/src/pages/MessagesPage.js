import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Form, Button, ListGroup, Spinner, Alert } from 'react-bootstrap';
import { messagesService } from '../services/api';
import './MessagesPage.css';

function MessagesPage({ user }) {
  const [conversations, setConversations] = useState([]);
  const [selectedConversation, setSelectedConversation] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchInbox();
  }, []);

  const fetchInbox = async () => {
    try {
      setLoading(true);
      const response = await messagesService.getInbox();
      setConversations(response.data);
    } catch (err) {
      setError('Fehler beim Laden der Nachrichten');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSelectConversation = async (conversation) => {
    setSelectedConversation(conversation);
    try {
      const response = await messagesService.getConversation(conversation.sender.id);
      setMessages(response.data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!newMessage.trim() || !selectedConversation) return;

    try {
      await messagesService.sendMessage(
        selectedConversation.sender.id,
        newMessage
      );
      setNewMessage('');
      // Nachricht zur Liste hinzufügen
      const sentMessage = {
        id: Date.now(),
        sender: user,
        receiver: selectedConversation.sender,
        content: newMessage,
        is_read: false,
        created_at: new Date().toISOString(),
      };
      setMessages([...messages, sentMessage]);
    } catch (err) {
      alert('Fehler beim Senden der Nachricht');
    }
  };

  return (
    <Container className="messages-container py-4">
      <Row className="h-100" style={{ minHeight: '80vh' }}>
        <Col md={4} className="mb-3">
          <Card>
            <Card.Header>
              <h5 className="mb-0">💬 Nachrichten</h5>
            </Card.Header>
            <ListGroup variant="flush">
              {loading ? (
                <div className="p-3 text-center">
                  <Spinner animation="border" size="sm" />
                </div>
              ) : conversations.length === 0 ? (
                <div className="p-3 text-center text-muted">
                  Keine Nachrichten
                </div>
              ) : (
                conversations.map((conv) => (
                  <ListGroup.Item
                    key={conv.id}
                    active={selectedConversation?.id === conv.id}
                    onClick={() => handleSelectConversation(conv)}
                    className="cursor-pointer"
                  >
                    <div>
                      <strong>{conv.sender.username}</strong>
                      <p className="text-muted small mb-0 text-truncate">
                        {conv.content}
                      </p>
                    </div>
                  </ListGroup.Item>
                ))
              )}
            </ListGroup>
          </Card>
        </Col>

        <Col md={8}>
          {selectedConversation ? (
            <Card className="d-flex flex-column h-100">
              <Card.Header>
                <h5 className="mb-0">{selectedConversation.sender.username}</h5>
              </Card.Header>
              <Card.Body className="flex-grow-1 overflow-auto">
                <div className="messages-list">
                  {messages.map((msg) => (
                    <div
                      key={msg.id}
                      className={`message-bubble mb-3 ${
                        msg.sender.id === user.id ? 'sent' : 'received'
                      }`}
                    >
                      <p className="mb-1">{msg.content}</p>
                      <small className="text-muted">
                        {new Date(msg.created_at).toLocaleTimeString('de-DE')}
                      </small>
                    </div>
                  ))}
                </div>
              </Card.Body>
              <Card.Footer>
                <Form onSubmit={handleSendMessage}>
                  <Form.Group className="d-flex gap-2">
                    <Form.Control
                      type="text"
                      placeholder="Schreib eine Nachricht..."
                      value={newMessage}
                      onChange={(e) => setNewMessage(e.target.value)}
                    />
                    <Button variant="primary" type="submit">
                      Senden
                    </Button>
                  </Form.Group>
                </Form>
              </Card.Footer>
            </Card>
          ) : (
            <Card className="d-flex align-items-center justify-content-center h-100">
              <div className="text-center text-muted">
                <p>Wähle eine Konversation um zu chatten</p>
              </div>
            </Card>
          )}
        </Col>
      </Row>
    </Container>
  );
}

export default MessagesPage;
