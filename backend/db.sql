CREATE DATABASE IF NOT EXISTS cybertwin;
USE cybertwin;

DROP TABLE IF EXISTS remediations;
DROP TABLE IF EXISTS notifications;
DROP TABLE IF EXISTS analysis_history;
DROP TABLE IF EXISTS vulnerabilities;
DROP TABLE IF EXISTS assets;
DROP TABLE IF EXISTS users;
DROP TABLE IF EXISTS companies;

CREATE TABLE companies (
  id INT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(255) NOT NULL,
  sector VARCHAR(100) NOT NULL,
  employees INT NOT NULL,
  servers INT NOT NULL,
  workstations INT NOT NULL,
  exposed_services JSON NOT NULL,
  location VARCHAR(255),
  description TEXT,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE users (
  id VARCHAR(36) PRIMARY KEY,
  username VARCHAR(255) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  name VARCHAR(255) NOT NULL,
  role VARCHAR(100) NOT NULL,
  avatar VARCHAR(100),
  company_id INT,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_users_company FOREIGN KEY (company_id) REFERENCES companies(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE assets (
  id VARCHAR(36) PRIMARY KEY,
  company_id INT NOT NULL,
  name VARCHAR(255) NOT NULL,
  type VARCHAR(100) NOT NULL,
  ip VARCHAR(45),
  os VARCHAR(255),
  criticality VARCHAR(50) NOT NULL,
  internet_facing TINYINT(1) NOT NULL DEFAULT 0,
  last_patch DATE,
  notes TEXT,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NULL,
  CONSTRAINT fk_assets_company FOREIGN KEY (company_id) REFERENCES companies(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE vulnerabilities (
  id VARCHAR(36) PRIMARY KEY,
  company_id INT NOT NULL,
  asset_id VARCHAR(36),
  title VARCHAR(255) NOT NULL,
  type VARCHAR(100) NOT NULL,
  severity VARCHAR(50) NOT NULL,
  cvss DECIMAL(3,1),
  cve VARCHAR(100),
  status VARCHAR(100) NOT NULL,
  description TEXT,
  remediation TEXT,
  discovered_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NULL,
  CONSTRAINT fk_vulns_company FOREIGN KEY (company_id) REFERENCES companies(id) ON DELETE CASCADE,
  CONSTRAINT fk_vulns_asset FOREIGN KEY (asset_id) REFERENCES assets(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE analysis_history (
  id VARCHAR(36) PRIMARY KEY,
  company_id INT NOT NULL,
  score INT NOT NULL,
  level VARCHAR(100) NOT NULL,
  timestamp DATETIME NOT NULL,
  assets_count INT NOT NULL,
  vulnerabilities_count INT NOT NULL,
  CONSTRAINT fk_history_company FOREIGN KEY (company_id) REFERENCES companies(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE notifications (
  id VARCHAR(36) PRIMARY KEY,
  company_id INT NOT NULL,
  type VARCHAR(100) NOT NULL,
  title VARCHAR(255) NOT NULL,
  message TEXT NOT NULL,
  `read` TINYINT(1) NOT NULL DEFAULT 0,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_notifications_company FOREIGN KEY (company_id) REFERENCES companies(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE remediations (
  id VARCHAR(36) PRIMARY KEY,
  company_id INT NOT NULL,
  title VARCHAR(255) NOT NULL,
  description TEXT,
  status VARCHAR(100) NOT NULL DEFAULT 'pending',
  assigned_to VARCHAR(255),
  due_date DATE,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NULL,
  CONSTRAINT fk_remediations_company FOREIGN KEY (company_id) REFERENCES companies(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

SET FOREIGN_KEY_CHECKS = 1;

INSERT INTO companies (id, name, sector, employees, servers, workstations, exposed_services, location, description, created_at)
VALUES
  (1, 'NovaTech Solutions', 'Fintech', 87, 12, 74, JSON_ARRAY('HTTPS', 'API REST', 'VPN', 'Email SMTP', 'FTP'), 'Paris, France', 'Éditeur de logiciels de gestion financière pour TPE/PME', '2024-01-15 00:00:00'),
  (2, 'MediCore Santé', 'Santé', 240, 28, 195, JSON_ARRAY('HTTPS', 'VPN', 'API REST', 'RDP', 'Email SMTP', 'SFTP', 'HL7 FHIR'), 'Lyon, France', 'Système d''information hospitalier pour établissements de soins', '2024-01-20 00:00:00'),
  (3, 'LogiFlow Transports', 'Transport', 520, 18, 430, JSON_ARRAY('HTTPS', 'API REST', 'Email SMTP', 'EDI', 'WebSocket'), 'Marseille, France', 'Plateforme logistique et gestion de flotte pour transporteurs', '2024-02-01 00:00:00');

INSERT INTO users (id, username, password, name, role, avatar, company_id, created_at)
VALUES
  ('user-1', 'admin', 'admin123', 'Alice Martin', 'admin', 'AM', 1, '2024-01-10 00:00:00'),
  ('user-2', 'bob', 'bob123', 'Bob Dupont', 'analyst', 'BD', 2, '2024-02-01 00:00:00');

INSERT INTO assets (id, company_id, name, type, ip, os, criticality, internet_facing, last_patch, notes, created_at)
VALUES
  ('asset-1', 1, 'Serveur Web Principal', 'web_server', '10.0.1.10', 'Ubuntu 22.04', 'critical', 1, '2024-11-01', 'Héberge le portail client principal', '2024-01-20 00:00:00'),
  ('asset-2', 1, 'Base de données PostgreSQL', 'database', '10.0.2.20', 'Debian 11', 'critical', 0, '2024-10-15', 'Données financières clients — accès restreint', '2024-01-20 00:00:00'),
  ('asset-3', 1, 'Firewall Fortinet', 'firewall', '10.0.0.1', 'FortiOS 7.4', 'critical', 1, '2024-12-01', 'Périmètre réseau principal', '2024-01-21 00:00:00'),
  ('asset-4', 1, 'Routeur Cisco Core', 'router', '10.0.0.2', 'Cisco IOS 15.2', 'high', 1, '2024-09-10', 'Interconnexion LAN/WAN', '2024-01-21 00:00:00'),
  ('asset-5', 1, 'Application ERP Interne', 'business_app', '10.0.3.30', 'Windows Server 2019', 'high', 0, '2024-08-20', 'Gestion comptabilité et RH', '2024-02-01 00:00:00'),
  ('asset-6', 1, 'Poste Direction Financière', 'workstation', '10.0.4.101', 'Windows 11 Pro', 'medium', 0, '2024-11-25', 'Accès total aux données financières', '2024-02-10 00:00:00'),
  ('asset-7', 2, 'Serveur FHIR', 'web_server', '192.168.1.10', 'RHEL 9', 'critical', 1, '2024-10-01', 'API HL7 FHIR pour partage dossiers patients', '2024-02-05 00:00:00'),
  ('asset-8', 2, 'BDD Patients Oracle', 'database', '192.168.2.5', 'Oracle Linux 8', 'critical', 0, '2024-09-15', 'Données médicales RGPD — HDS', '2024-02-05 00:00:00'),
  ('asset-9', 2, 'Serveur RDP Télétravail', 'web_server', '192.168.1.50', 'Windows Server 2022', 'high', 1, '2024-07-10', 'Accès distant personnel soignant', '2024-02-10 00:00:00'),
  ('asset-10', 3, 'Plateforme EDI', 'business_app', '172.16.1.10', 'Ubuntu 20.04', 'high', 1, '2024-06-15', 'Échange de données avec partenaires logistiques', '2024-03-01 00:00:00'),
  ('asset-11', 3, 'Firewall périmètre', 'firewall', '172.16.0.1', 'pfSense 2.7', 'critical', 1, '2024-11-20', 'Périmètre DMZ', '2024-03-01 00:00:00');

INSERT INTO vulnerabilities (id, company_id, asset_id, title, type, severity, cvss, cve, status, description, remediation, discovered_at)
VALUES
  ('vuln-1', 1, 'asset-1', 'SSL/TLS version obsolète (TLS 1.0)', 'outdated_software', 'high', 7.4, 'CVE-2021-3449', 'open', 'Le serveur accepte encore des connexions TLS 1.0, exposant les échanges à des attaques POODLE et BEAST.', 'Désactiver TLS 1.0 et 1.1, forcer TLS 1.3 minimum.', '2024-11-15 00:00:00'),
  ('vuln-2', 1, 'asset-2', 'Mot de passe par défaut sur compte admin', 'weak_password', 'critical', 9.8, NULL, 'open', 'Plusieurs comptes d''administration utilisent encore les identifiants constructeur d''origine.', 'Forcer le changement immédiat, activer MFA.', '2024-11-20 00:00:00'),
  ('vuln-3', 1, 'asset-4', 'Port SSH exposé sur Internet (port 22)', 'exposed_port', 'high', 7.5, NULL, 'open', 'Le port SSH est accessible depuis Internet sans restriction IP.', 'Restreindre l''accès SSH aux seules IP de l''entreprise, déployer fail2ban.', '2024-11-18 00:00:00'),
  ('vuln-4', 1, 'asset-2', 'Absence de sauvegarde chiffrée hors-site', 'no_backup', 'medium', 5.9, NULL, 'open', 'Les sauvegardes sont stockées uniquement en local, sans chiffrement.', 'Mettre en place un plan 3-2-1.', '2024-11-22 00:00:00'),
  ('vuln-5', 1, 'asset-4', 'Firmware routeur non mis à jour (CVE critique)', 'outdated_software', 'critical', 9.1, 'CVE-2023-20198', 'in_progress', 'Le firmware du routeur Cisco présente une vulnérabilité critique RCE.', 'Appliquer immédiatement le patch Cisco IOS 15.2(7)E6.', '2024-11-10 00:00:00'),
  ('vuln-6', 1, 'asset-1', 'Injection SQL dans le formulaire de recherche', 'exposed_port', 'critical', 9.3, NULL, 'open', 'Le paramètre de recherche du portail client n''est pas sanitisé.', 'Utiliser des requêtes paramétrées, mettre en place un WAF.', '2024-12-01 00:00:00'),
  ('vuln-7', 2, 'asset-7', 'API FHIR sans authentification OAuth2', 'exposed_port', 'critical', 9.6, NULL, 'open', 'L''API FHIR expose des données patients sans vérification de token OAuth2.', 'Implémenter SMART on FHIR avec OAuth2/OIDC obligatoire.', '2024-11-25 00:00:00'),
  ('vuln-8', 2, 'asset-9', 'RDP exposé sans NLA ni VPN', 'exposed_port', 'critical', 9.0, 'CVE-2019-0708', 'open', 'Le serveur RDP est exposé directement sur Internet sans Network Level Authentication.', 'Mettre le RDP derrière un VPN, activer NLA, restreindre aux IP connues.', '2024-11-28 00:00:00'),
  ('vuln-9', 2, 'asset-8', 'Chiffrement base de données patients insuffisant', 'misconfiguration', 'high', 8.1, NULL, 'in_progress', 'Les colonnes sensibles (DPI, diagnostics) ne sont pas chiffrées au niveau colonne.', 'Activer Oracle TDE ou chiffrement applicatif AES-256 sur les colonnes sensibles.', '2024-12-03 00:00:00'),
  ('vuln-10', 3, 'asset-10', 'EDI sans validation des entrées XML', 'outdated_software', 'high', 7.8, NULL, 'open', 'La plateforme EDI accepte des payloads XML sans validation de schéma, exposant à XXE.', 'Activer la validation XSD et désactiver les entités externes XML.', '2024-12-05 00:00:00'),
  ('vuln-11', 3, 'asset-10', 'Certificat SSL expiré sur le service EDI', 'outdated_software', 'medium', 5.4, NULL, 'open', 'Le certificat SSL du service EDI est expiré depuis 14 jours.', 'Renouveler le certificat Let''s Encrypt et automatiser le renouvellement.', '2024-12-10 00:00:00');

INSERT INTO analysis_history (id, company_id, score, level, timestamp, assets_count, vulnerabilities_count)
VALUES
  (UUID(), 1, 58, 'high', '2024-10-01 00:00:00', 5, 4),
  (UUID(), 1, 65, 'high', '2024-10-15 00:00:00', 5, 5),
  (UUID(), 1, 72, 'critical', '2024-11-01 00:00:00', 6, 5),
  (UUID(), 1, 68, 'high', '2024-11-15 00:00:00', 6, 6),
  (UUID(), 2, 80, 'critical', '2024-11-10 00:00:00', 3, 3),
  (UUID(), 3, 44, 'medium', '2024-11-20 00:00:00', 2, 2);