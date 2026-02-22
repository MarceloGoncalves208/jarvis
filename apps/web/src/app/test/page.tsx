'use client';

import { useState } from 'react';

export default function TestPage() {
  const [message, setMessage] = useState('');
  const [response, setResponse] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim()) return;

    setLoading(true);
    setResponse('');

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message }),
      });

      const data = await res.json();
      setResponse(data.content || data.error || 'No response');
    } catch (error) {
      setResponse('Error: ' + (error as Error).message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ padding: '40px', maxWidth: '600px', margin: '0 auto' }}>
      <h1 style={{ color: '#00D4FF', marginBottom: '20px' }}>Jarvis Test Page</h1>

      <form onSubmit={handleSubmit}>
        <input
          type="text"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Digite sua mensagem..."
          style={{
            width: '100%',
            padding: '12px',
            fontSize: '16px',
            backgroundColor: '#1A2638',
            border: '1px solid #0066CC',
            borderRadius: '8px',
            color: 'white',
            marginBottom: '10px',
          }}
        />

        <button
          type="submit"
          disabled={loading || !message.trim()}
          style={{
            width: '100%',
            padding: '12px',
            fontSize: '16px',
            backgroundColor: loading ? '#333' : '#00D4FF',
            color: loading ? '#666' : '#0A1628',
            border: 'none',
            borderRadius: '8px',
            cursor: loading ? 'not-allowed' : 'pointer',
          }}
        >
          {loading ? 'Enviando...' : 'Enviar'}
        </button>
      </form>

      {response && (
        <div
          style={{
            marginTop: '20px',
            padding: '15px',
            backgroundColor: '#1A2638',
            borderRadius: '8px',
            border: '1px solid #0066CC',
          }}
        >
          <strong style={{ color: '#00D4FF' }}>Resposta:</strong>
          <p style={{ marginTop: '10px', whiteSpace: 'pre-wrap' }}>{response}</p>
        </div>
      )}
    </div>
  );
}
