


le nom de la base de données c'est agent_chat










-- Table des agents (matricules valides)
CREATE TABLE agents (
    id INT AUTO_INCREMENT PRIMARY KEY,
    matricule VARCHAR(20) UNIQUE NOT NULL
);





-- Ajouter les colonnes nom, prenom, pdf à la table agents
ALTER TABLE agents ADD COLUMN nom VARCHAR(50) NOT NULL AFTER matricule;
ALTER TABLE agents ADD COLUMN prenom VARCHAR(50) NOT NULL AFTER nom;
ALTER TABLE agents ADD COLUMN pdf VARCHAR(255) DEFAULT NULL AFTER prenom;

-- Mettre à jour les matricules existants avec des données exemple
UPDATE agents SET nom='Dupont', prenom='Jean', pdf='MAT001.pdf' WHERE matricule='MAT001';
UPDATE agents SET nom='Martin', prenom='Sophie', pdf='MAT002.pdf' WHERE matricule='MAT002';
UPDATE agents SET nom='Durand', prenom='Pierre', pdf=NULL WHERE matricule='MAT003';



-- Table des messages
CREATE TABLE messages (
    id INT AUTO_INCREMENT PRIMARY KEY,
    matricule VARCHAR(20) NOT NULL,
    sender ENUM('agent', 'bot') NOT NULL,
    message TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (matricule) REFERENCES agents(matricule) ON DELETE CASCADE
);

-- Insertion de 3 matricules exemple
INSERT INTO agents (matricule) VALUES
('MAT001'),
('MAT002'),
('MAT003');






















CREATE TABLE agent_auth (
    id INT AUTO_INCREMENT PRIMARY KEY,
    matricule VARCHAR(20) NOT NULL,
    email VARCHAR(255) NOT NULL,
    google_id VARCHAR(255) NOT NULL,
    date_connexion TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);