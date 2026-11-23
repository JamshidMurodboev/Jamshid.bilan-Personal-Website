'use client';
import { useState } from 'react';

export default function TestAuthPage() {
  const [email, setEmail] = useState('');
  const [link, setLink] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  async function generate() {
    setError('');
    setLink('');
    setCopied(false);
    if (!email) return;
    setLoading(true);
    try {
      const res = await fetch('/api/admin/magic-link', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Failed');
      } else {
        setLink(data.link);
      }
    } catch {
      setError('Network error');
    } finally {
      setLoading(false);
    }
  }

  function copy() {
    navigator.clipboard.writeText(link);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div className="max-w-2xl mx-auto py-10 px-4">
      <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-8">
        <div className="flex items-center gap-3 mb-6">
          <span className="text-3xl">🔗</span>
          <div>
            <h1 className="text-xl font-bold text-gray-900 dark:text-white">Magic Link Generator</h1>
            <p className="text-sm text-gray-500 dark:text-gray-400">Generate a one-time login link for any user email</p>
          </div>
        </div>

        <div className="bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-700 rounded-xl p-4 mb-6">
          <p className="text-sm text-amber-800 dark:text-amber-300">
            ⚠️ <strong>Test mode only.</strong> Links expire after 1 hour and can only be used once. Use for QA testing authenticated flows.
          </p>
        </div>

        <div className="flex gap-3 mb-4">
          <input
            type="email"
            value={email}
            onChange={e => setEmail(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && generate()}
            placeholder="user@example.com"
            className="flex-1 border border-gray-300 dark:border-gray-600 rounded-xl px-4 py-2.5 text-sm bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-teal-500"
          />
          <button
            onClick={generate}
            disabled={loading || !email}
            className="bg-teal-700 hover:bg-teal-800 disabled:opacity-50 text-white px-5 py-2.5 rounded-xl text-sm font-semibold transition"
          >
            {loading ? 'Generating…' : 'Generate'}
          </button>
        </div>

        {error && (
          <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-700 rounded-xl p-4 text-sm text-red-700 dark:text-red-300">
            ❌ {error}
          </div>
        )}

        {link && (
          <div className="mt-4 space-y-3">
            <div className="bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl p-4">
              <p className="text-xs text-gray-500 dark:text-gray-400 mb-2 font-medium">ONE-TIME LOGIN LINK</p>
              <p className="text-xs text-gray-700 dark:text-gray-300 break-all font-mono leading-relaxed">{link}</p>
            </div>
            <div className="flex gap-3">
              <button
                onClick={copy}
                className="flex-1 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 text-gray-800 dark:text-gray-100 py-2.5 rounded-xl text-sm font-medium transition"
              >
                {copied ? '✅ Copied!' : '📋 Copy Link'}
              </button>
              <a
                href={link}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 text-center bg-teal-700 hover:bg-teal-800 text-white py-2.5 rounded-xl text-sm font-semibold transition"
              >
                🚀 Open & Login
              </a>
            </div>
            <p className="text-xs text-gray-400 dark:text-gray-500 text-center">Link expires in 1 hour · Single use only</p>
          </div>
        )}
      </div>
    </div>
  );
}
