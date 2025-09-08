// C:\Smart Queue Management System\smartqueue-frontend\server\server.js

import express from 'express';
import { createClient } from '@supabase/supabase-js';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.resolve(__dirname, '.env') });

const app = express();
const port = process.env.PORT || 3000;

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_ANON_KEY;
// NEW: Get the Service Role Key
const supabaseServiceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseKey || !supabaseServiceRoleKey) { // Check for service role key too
    console.error('ERROR: Supabase URL, Anon Key, or Service Role Key is missing. Please check your .env file.');
    console.error(`SUPABASE_URL: ${supabaseUrl ? 'Loaded' : 'MISSING'}`);
    console.error(`SUPABASE_ANON_KEY: ${supabaseKey ? 'Loaded' : 'MISSING'}`);
    console.error(`SUPABASE_SERVICE_ROLE_KEY: ${supabaseServiceRoleKey ? 'Loaded' : 'MISSING'}`);
    process.exit(1);
}

// Initialize Supabase client for the backend using the SERVICE ROLE KEY
// This client will bypass RLS, which is appropriate for a trusted backend.
const supabase = createClient(supabaseUrl, supabaseServiceRoleKey); // <<< CHANGED HERE

// Middleware
app.use(cors());
app.use(express.json());

// --- API Endpoints ---

app.get('/', (req, res) => {
    res.send('SmartQueue Backend is running!');
});

// --- User Profiles API ---

app.get('/api/user-profiles', async (req, res) => {
    try {
        const { data, error } = await supabase
            .from('user_profiles')
            .select('*');

        if (error) {
            console.error('Error fetching user profiles:', error);
            return res.status(500).json({ error: 'Failed to fetch user profiles' });
        }
        res.json(data);
    } catch (err) {
        console.error('Caught exception fetching user profiles:', err);
        res.status(500).json({ error: 'Internal server error' });
    }
});

app.get('/api/user-role', async (req, res) => {
    const email = req.query.email;
    console.log(`Backend received request for user role. Email: ${email}`);

    if (!email) {
        console.error('Error: Email parameter is missing in user-role request.');
        return res.status(400).json({ error: 'Email parameter is required.' });
    }

    try {
        const { data, error } = await supabase
            .from('user_profiles')
            .select('role')
            .eq('email', email)
            .single();

        if (error) {
            console.error(`Error fetching role for ${email}:`, error);
            if (error.code === 'PGRST116' && error.details === 'The result contains 0 rows') {
                 console.log(`User profile not found for email: ${email}. Supabase returned 0 rows.`);
                 return res.status(404).json({ error: 'User not found.' });
            }
            return res.status(500).json({ error: 'Failed to fetch user role.' });
        }

        if (data) {
            console.log(`Successfully fetched role for ${email}: ${data.role}`);
            res.json({ role: data.role });
        } else {
            console.log(`No data returned for ${email}, implying no role found.`);
            res.status(404).json({ error: 'User not found or role not set' });
        }

    } catch (err) {
        console.error(`Unhandled exception fetching role for ${email}:`, err);
        res.status(500).json({ error: 'Internal server error.' });
    }
});

app.put('/api/user-profiles/:id', async (req, res) => {
    const { id } = req.params;
    const { role } = req.body;

    if (!role) {
        return res.status(400).json({ error: 'Role is required' });
    }

    try {
        const { data, error } = await supabase
            .from('user_profiles')
            .update({ role: role })
            .eq('id', id)
            .select()
            .single();

        if (error) {
            console.error(`Error updating user profile ${id}:`, error);
            return res.status(500).json({ error: 'Failed to update user profile' });
        }
        if (!data) {
            return res.status(404).json({ error: 'User profile not found' });
        }
        res.json(data);
    } catch (err) {
        console.error('Caught exception updating user profile:', err);
        res.status(500).json({ error: 'Internal server error' });
    }
});

app.delete('/api/user-profiles/:id', async (req, res) => {
    const { id } = req.params;
    try {
        const { error } = await supabase
            .from('user_profiles')
            .delete()
            .eq('id', id);

        if (error) {
            console.error(`Error deleting user profile ${id}:`, error);
            return res.status(500).json({ error: 'Failed to delete user profile' });
        }
        res.status(204).send();
    } catch (err) {
        console.error('Caught exception deleting user profile:', err);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// --- Queue Management API ---

app.get('/api/queues', async (req, res) => {
    try {
        const { data, error } = await supabase
            .from('queues')
            .select(`
                *,
                services ( name )
            `)
            .order('created_at', { ascending: true });

        if (error) {
            console.error('Error fetching queues:', error);
            return res.status(500).json({ error: 'Failed to fetch queues' });
        }

        const formattedData = data.map(queue => ({
            ...queue,
            service_name: queue.services ? queue.services.name : 'Unknown Service'
        }));

        res.json(formattedData);
    } catch (err) {
        console.error('Caught exception fetching queues:', err);
        res.status(500).json({ error: 'Internal server error' });
    }
});

app.post('/api/queues', async (req, res) => {
    const { name, description, service_id } = req.body;

    if (!name || !service_id) {
        return res.status(400).json({ error: 'Name and service_id are required' });
    }

    try {
        const { data, error } = await supabase
            .from('queues')
            .insert([
                { name, description, status: 'waiting', service_id }
            ])
            .select()
            .single();

        if (error) {
            console.error('Error adding queue entry:', error);
            return res.status(500).json({ error: 'Failed to add queue entry' });
        }
        res.status(201).json(data);
    } catch (err) {
        console.error('Caught exception adding queue entry:', err);
        res.status(500).json({ error: 'Internal server error' });
    }
});

app.put('/api/queues/:id/serve', async (req, res) => {
    const { id } = req.params;
    try {
        const { data, error } = await supabase
            .from('queues')
            .update({ status: 'serving' })
            .eq('id', id)
            .select()
            .single();

        if (error) {
            console.error(`Error serving queue ${id}:`, error);
            return res.status(500).json({ error: 'Failed to update queue status' });
        }
        if (!data) {
            return res.status(404).json({ error: 'Queue entry not found' });
        }
        res.json(data);
    } catch (err) {
        console.error('Caught exception serving queue:', err);
        res.status(500).json({ error: 'Internal server error' });
    }
});

app.put('/api/queues/:id/complete', async (req, res) => {
    const { id } = req.params;
    try {
        const { data, error } = await supabase
            .from('queues')
            .update({ status: 'completed' })
            .eq('id', id)
            .select()
            .single();

        if (error) {
            console.error(`Error completing queue ${id}:`, error);
            return res.status(500).json({ error: 'Failed to update queue status' });
        }
        if (!data) {
            return res.status(404).json({ error: 'Queue entry not found' });
        }
        res.json(data);
    } catch (err) {
        console.error('Caught exception completing queue:', err);
        res.status(500).json({ error: 'Internal server error' });
    }
});

app.delete('/api/queues/:id', async (req, res) => {
    const { id } = req.params;
    try {
        const { error } = await supabase
            .from('queues')
            .delete()
            .eq('id', id);

        if (error) {
            console.error(`Error deleting queue ${id}:`, error);
            if (error.code === '23503') {
                return res.status(409).json({ error: 'Cannot delete queue: it is linked to a service.' });
            }
            return res.status(500).json({ error: 'Failed to delete queue entry' });
        }
        res.status(204).send();
    } catch (err) {
        console.error('Caught exception deleting queue entry:', err);
        res.status(500).json({ error: 'Internal server error' });
    }
});


// --- NEW: Services API ---

app.get('/api/services', async (req, res) => {
    try {
        const { data, error } = await supabase
            .from('services')
            .select('*')
            .eq('is_active', true)
            .order('name', { ascending: true });

        if (error) {
            console.error('Error fetching services:', error);
            return res.status(500).json({ error: 'Failed to fetch services' });
        }
        res.json(data);
    } catch (err) {
        console.error('Caught exception fetching services:', err);
        res.status(500).json({ error: 'Internal server error' });
    }
});

app.post('/api/services', async (req, res) => {
    const { name, description } = req.body;

    if (!name) {
        return res.status(400).json({ error: 'Service name is required' });
    }

    try {
        const { data, error } = await supabase
            .from('services')
            .insert([
                { name, description }
            ])
            .select()
            .single();

        if (error) {
            console.error('Error adding service:', error);
            if (error.code === '23505') {
                return res.status(409).json({ error: 'Service with this name already exists' });
            }
            return res.status(500).json({ error: 'Failed to add service' });
        }
        res.status(201).json(data);
    } catch (err) {
        console.error('Caught exception adding service:', err);
        res.status(500).json({ error: 'Internal server error' });
    }
});

app.put('/api/services/:id', async (req, res) => {
    const { id } = req.params;
    const { name, description, is_active } = req.body;

    if (!name && description === undefined && is_active === undefined) {
        return res.status(400).json({ error: 'At least one field (name, description, or is_active) is required for update' });
    }

    const updateData = {};
    if (name !== undefined) updateData.name = name;
    if (description !== undefined) updateData.description = description;
    if (is_active !== undefined) updateData.is_active = is_active;

    try {
        const { data, error } = await supabase
            .from('services')
            .update(updateData)
            .eq('id', id)
            .select()
            .single();

        if (error) {
            console.error(`Error updating service ${id}:`, error);
            if (error.code === '23505') {
                return res.status(409).json({ error: 'Service with this name already exists' });
            }
            return res.status(500).json({ error: 'Failed to update service' });
        }
        if (!data) {
            return res.status(404).json({ error: 'Service not found' });
        }
        res.json(data);
    } catch (err) {
        console.error('Caught exception updating service:', err);
        res.status(500).json({ error: 'Internal server error' });
    }
});

app.delete('/api/services/:id', async (req, res) => {
    const { id } = req.params;
    try {
        const { error } = await supabase
            .from('services')
            .delete()
            .eq('id', id);

        if (error) {
            console.error(`Error deleting service ${id}:`, error);
            if (error.code === '23503') {
                return res.status(409).json({ error: 'Cannot delete service: queues are linked to it. Please update or delete linked queues first.' });
            }
            return res.status(500).json({ error: 'Failed to delete service' });
        }
        res.status(204).send();
    } catch (err) {
        console.error('Caught exception deleting service:', err);
        res.status(500).json({ error: 'Internal server error' });
    }
});


// Start the server
app.listen(port, () => {
    console.log(`SmartQueue Backend listening at http://localhost:${port}`);
});
