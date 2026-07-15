require('dotenv').config();
const path = require('path');
const express = require('express');
const cors = require('cors');

const http = require('http');
const { Server } = require('socket.io');

const supabase = require('./db/supabase');

const authRoutes = require('./routes/auth');
const profileRoutes = require('./routes/profile');
const skillsRoutes = require('./routes/skills');
const gigRoutes = require('./routes/gigs');
const applicationRoutes = require('./routes/applications');
const dashboardRoutes = require('./routes/dashboard');
const notificationRoutes = require('./routes/notifications');
const teamRoutes = require('./routes/teams');
const teamApplicationRoutes = require('./routes/teamApplications');
const internshipRoutes = require('./routes/internships');
const searchRoutes = require('./routes/search');
const savedRoutes = require('./routes/saved');
const adminRoutes = require('./routes/admin');
const uploadRoutes = require('./routes/upload');
const reviewsRoutes = require('./routes/reviews');
const messageRoutes = require('./routes/messages');

const app = express();

const server = http.createServer(app);

const io = new Server(server, {
    cors: {
        origin: '*',
        methods: ['GET', 'POST']
    }
});
app.set('io', io);

/* -----------------------------
   Environment Validation
----------------------------- */

const requiredEnvVars = [
    'SUPABASE_URL',
    'SUPABASE_SERVICE_ROLE_KEY'
];

for (const envVar of requiredEnvVars) {
    if (!process.env[envVar]) {
        console.error(`❌ Missing environment variable: ${envVar}`);
        process.exit(1);
    }
}

/* -----------------------------
   Middleware
----------------------------- */

app.use(cors({
    origin: true,
    credentials: true
}));

app.use(express.json());

/* -----------------------------
   API Health Check
----------------------------- */

app.get('/', (req, res) => {

    res.json({
        success: true,
        message: 'SkillConnect API Running'
    });

});

/* -----------------------------
   Database Health Check
----------------------------- */

app.get('/api/health/db', async (req, res) => {

    try {

        const { error } = await supabase
            .from('profiles')
            .select('*')
            .limit(1);

        if (error) {
            throw error;
        }

        return res.json({
            success: true,
            database: 'Connected'
        });

    } catch (err) {

        console.error('Database Health Check Error:', err);

        return res.status(500).json({
            success: false,
            database: 'Disconnected'
        });

    }

});
app.get('/socket.io.js', (req, res) => {

    const socketPath = path.join(
        __dirname,
        'node_modules',
        'socket.io',
        'client-dist',
        'socket.io.min.js'
    );

    console.log('Socket file:', socketPath);

    res.sendFile(socketPath);

});

/* -----------------------------
   Routes
----------------------------- */

app.use('/api/auth', authRoutes);
app.use('/api/profile', profileRoutes);
app.use('/api/skills', skillsRoutes);
app.use('/api/gigs', gigRoutes);
app.use('/api/applications', applicationRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/teams', teamRoutes);
app.use('/api/team-applications', teamApplicationRoutes);
app.use('/api/internships', internshipRoutes);
app.use('/api/search', searchRoutes);
app.use('/api/saved', savedRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/upload', uploadRoutes);
app.use('/api/reviews', reviewsRoutes);
app.use('/api/messages', messageRoutes);
/* -----------------------------
   Socket.IO
----------------------------- */
const onlineUsers = {};
io.on('connection', (socket) => {

    console.log(`🔌 User Connected: ${socket.id}`);

    socket.on('join', (userId) => {
console.log(
    'JOIN REQUEST:',
    userId
);
    socket.join(userId);

    onlineUsers[userId] = socket.id;

    io.emit(
        'online_users',
        Object.keys(onlineUsers)
    );

    console.log(
        `🟢 User ${userId} Online`
    );

});

    socket.on('send_message', (data) => {

        io.to(data.receiver_id).emit(
            'receive_message',
            data
        );

    });

    socket.on('disconnect', () => {

    const userId = Object.keys(
        onlineUsers
    ).find(
        id =>
            onlineUsers[id] ===
            socket.id
    );

    if(userId){

        delete onlineUsers[userId];

        io.emit(
            'online_users',
            Object.keys(onlineUsers)
        );

        console.log(
            `🔴 User ${userId} Offline`
        );

    }

});
socket.on(
    'typing',
    (data) => {

        io.to(
            data.receiver_id
        ).emit(
            'user_typing'
        );

    }
);

socket.on(
    'stop_typing',
    (data) => {

        io.to(
            data.receiver_id
        ).emit(
            'user_stop_typing'
        );

    }
);

});
/* -----------------------------
   404 Handler
----------------------------- */

app.use((req, res) => {

    res.status(404).json({
        success: false,
        message: 'Route not found'
    });

});

/* -----------------------------
   Global Error Handler
----------------------------- */

app.use((err, req, res, next) => {

    console.error('Unhandled Error:', err);

    res.status(500).json({
        success: false,
        message: 'Internal server error'
    });

});

/* -----------------------------
   Server Start
----------------------------- */

const PORT = process.env.PORT || 4000;

server.listen(PORT, () => {

    console.log('=================================');
    console.log(`🚀 SkillConnect API Started`);
    console.log(`📡 Port: ${PORT}`);
    console.log(`🌍 Environment: ${process.env.NODE_ENV || 'development'}`);
    console.log('=================================');

});