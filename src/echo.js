import Echo from 'laravel-echo';
import Pusher from 'pusher-js';

// Echo needs Pusher available as a global for the Reverb driver
window.Pusher = Pusher;

export default new Echo({
    broadcaster: 'reverb',
    key:     import.meta.env.VITE_REVERB_APP_KEY,
    wsHost:  import.meta.env.VITE_REVERB_HOST,
    wsPort:  import.meta.env.VITE_REVERB_PORT ?? 8080,
    wssPort: import.meta.env.VITE_REVERB_PORT ?? 8080,
    forceTLS: (import.meta.env.VITE_REVERB_SCHEME ?? 'http') === 'https',
    enabledTransports: ['ws', 'wss'],
});