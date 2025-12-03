-- Create badges table
CREATE TABLE IF NOT EXISTS badges (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    description TEXT,
    icon VARCHAR(50), -- e.g., Lucide icon name
    criteria VARCHAR(100), -- e.g., 'streak_7', 'early_bird'
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create user_badges table
CREATE TABLE IF NOT EXISTS user_badges (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    badge_id INT NOT NULL,
    earned_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES socios(id) ON DELETE CASCADE,
    FOREIGN KEY (badge_id) REFERENCES badges(id) ON DELETE CASCADE,
    UNIQUE KEY unique_user_badge (user_id, badge_id)
);

-- Create class_ratings table
CREATE TABLE IF NOT EXISTS class_ratings (
    id INT AUTO_INCREMENT PRIMARY KEY,
    class_id INT NOT NULL,
    user_id INT NOT NULL,
    rating INT NOT NULL CHECK (rating >= 1 AND rating <= 5),
    comment TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (class_id) REFERENCES clases(id) ON DELETE CASCADE,
    FOREIGN KEY (user_id) REFERENCES socios(id) ON DELETE CASCADE
);

-- Insert initial badges
INSERT INTO badges (name, description, icon, criteria) VALUES 
('Primeros Pasos', 'Completaste tu primera clase', 'award', 'first_class'),
('Racha de 7 Días', 'Asististe 7 días seguidos', 'flame', 'streak_7'),
('Madrugador', 'Asististe a una clase antes de las 8 AM', 'sun', 'early_bird'),
('Guerrero de Fin de Semana', 'Asististe sábado o domingo', 'sword', 'weekend_warrior');
