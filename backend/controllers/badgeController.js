const db = require('../config/config');

// Get all badges earned by a user
exports.getUserBadges = async (req, res) => {
    try {
        const userId = req.user.id;
        const [rows] = await db.query(`
            SELECT b.*, ub.earned_at 
            FROM badges b
            JOIN user_badges ub ON b.id = ub.badge_id
            WHERE ub.user_id = ?
            ORDER BY ub.earned_at DESC
        `, [userId]);
        res.json(rows);
    } catch (error) {
        console.error('Error fetching user badges:', error);
        res.status(500).json({ message: 'Error al obtener insignias' });
    }
};

// Helper to check and award badges (internal use)
exports.checkBadges = async (userId) => {
    try {
        // 1. First Class Badge
        const [attendanceCount] = await db.query('SELECT COUNT(*) as count FROM asistencias WHERE socio_id = ?', [userId]);
        if (attendanceCount[0].count >= 1) {
            await awardBadge(userId, 'first_class');
        }

        // 2. Streak 7 Days (Simplified check)
        // In a real app, this would be more complex SQL
        // For now, let's just check total attendance > 7 as a placeholder
        if (attendanceCount[0].count >= 7) {
            await awardBadge(userId, 'streak_7');
        }

        // 3. Early Bird (Check if last attendance was before 8 AM)
        const [lastAttendance] = await db.query('SELECT fecha FROM asistencias WHERE socio_id = ? ORDER BY fecha DESC LIMIT 1', [userId]);
        if (lastAttendance.length > 0) {
            const date = new Date(lastAttendance[0].fecha);
            if (date.getHours() < 8) {
                await awardBadge(userId, 'early_bird');
            }
            // 4. Weekend Warrior
            const day = date.getDay();
            if (day === 0 || day === 6) {
                await awardBadge(userId, 'weekend_warrior');
            }
        }

    } catch (error) {
        console.error('Error checking badges:', error);
    }
};

async function awardBadge(userId, criteria) {
    try {
        const [badge] = await db.query('SELECT id FROM badges WHERE criteria = ?', [criteria]);
        if (badge.length === 0) return;

        const badgeId = badge[0].id;
        // Insert if not exists (IGNORE handles duplicates due to unique constraint)
        await db.query('INSERT IGNORE INTO user_badges (user_id, badge_id) VALUES (?, ?)', [userId, badgeId]);
    } catch (error) {
        console.error(`Error awarding badge ${criteria}:`, error);
    }
}
