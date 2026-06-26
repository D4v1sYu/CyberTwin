import { v4 as uuidv4 } from 'uuid'

export const db = {
  users: [
    {
      id: 'user-1',
      username: 'admin',
      password: 'admin123',
      name: 'Alice Martin',
      role: 'admin',
      avatar: 'AM',
      companyId: 1,
      createdAt: new Date('2024-01-10').toISOString()
    },
    {
      id: 'user-2',
      username: 'bob',
      password: 'bob123',
      name: 'Bob Dupont',
      role: 'analyst',
      avatar: 'BD',
      companyId: 2,
      createdAt: new Date('2024-02-01').toISOString()
    }
  ],

  sessions: {},

  companies: [
    {
      id: 1,
      name: 'NovaTech Solutions',
      sector: 'Fintech',
      employees: 87,
      servers: 12,
      workstations: 74,
      exposedServices: ['HTTPS', 'API REST', 'VPN', 'Email SMTP', 'FTP'],
      location: 'Paris, France',
      description: 'Éditeur de logiciels de gestion financière pour TPE/PME',
      createdAt: new Date('2024-01-15').toISOString()
    },
    {
      id: 2,
      name: 'MediCore Santé',
      sector: 'Santé',
      employees: 240,
      servers: 28,
      workstations: 195,
      exposedServices: ['HTTPS', 'VPN', 'API REST', 'RDP', 'Email SMTP', 'SFTP', 'HL7 FHIR'],
      location: 'Lyon, France',
      description: 'Système d\'information hospitalier pour établissements de soins',
      createdAt: new Date('2024-01-20').toISOString()
    },
    {
      id: 3,
      name: 'LogiFlow Transports',
      sector: 'Transport',
      employees: 520,
      servers: 18,
      workstations: 430,
      exposedServices: ['HTTPS', 'API REST', 'Email SMTP', 'EDI', 'WebSocket'],
      location: 'Marseille, France',
      description: 'Plateforme logistique et gestion de flotte pour transporteurs',
      createdAt: new Date('2024-02-01').toISOString()
    }
  ],

  assets: [
    {
      id: 'asset-1', companyId: 1, name: 'Serveur Web Principal', type: 'web_server',
      ip: '10.0.1.10', os: 'Ubuntu 22.04', criticality: 'critical', internetFacing: true,
      lastPatch: '2024-11-01', notes: 'Héberge le portail client principal',
      createdAt: new Date('2024-01-20').toISOString()
    },
    {
      id: 'asset-2', companyId: 1, name: 'Base de données PostgreSQL', type: 'database',
      ip: '10.0.2.20', os: 'Debian 11', criticality: 'critical', internetFacing: false,
      lastPatch: '2024-10-15', notes: 'Données financières clients — accès restreint',
      createdAt: new Date('2024-01-20').toISOString()
    },
    {
      id: 'asset-3', companyId: 1, name: 'Firewall Fortinet', type: 'firewall',
      ip: '10.0.0.1', os: 'FortiOS 7.4', criticality: 'critical', internetFacing: true,
      lastPatch: '2024-12-01', notes: 'Périmètre réseau principal',
      createdAt: new Date('2024-01-21').toISOString()
    },
    {
      id: 'asset-4', companyId: 1, name: 'Routeur Cisco Core', type: 'router',
      ip: '10.0.0.2', os: 'Cisco IOS 15.2', criticality: 'high', internetFacing: true,
      lastPatch: '2024-09-10', notes: 'Interconnexion LAN/WAN',
      createdAt: new Date('2024-01-21').toISOString()
    },
    {
      id: 'asset-5', companyId: 1, name: 'Application ERP Interne', type: 'business_app',
      ip: '10.0.3.30', os: 'Windows Server 2019', criticality: 'high', internetFacing: false,
      lastPatch: '2024-08-20', notes: 'Gestion comptabilité et RH',
      createdAt: new Date('2024-02-01').toISOString()
    },
    {
      id: 'asset-6', companyId: 1, name: 'Poste Direction Financière', type: 'workstation',
      ip: '10.0.4.101', os: 'Windows 11 Pro', criticality: 'medium', internetFacing: false,
      lastPatch: '2024-11-25', notes: 'Accès total aux données financières',
      createdAt: new Date('2024-02-10').toISOString()
    },
    {
      id: 'asset-7', companyId: 2, name: 'Serveur FHIR', type: 'web_server',
      ip: '192.168.1.10', os: 'RHEL 9', criticality: 'critical', internetFacing: true,
      lastPatch: '2024-10-01', notes: 'API HL7 FHIR pour partage dossiers patients',
      createdAt: new Date('2024-02-05').toISOString()
    },
    {
      id: 'asset-8', companyId: 2, name: 'BDD Patients Oracle', type: 'database',
      ip: '192.168.2.5', os: 'Oracle Linux 8', criticality: 'critical', internetFacing: false,
      lastPatch: '2024-09-15', notes: 'Données médicales RGPD — HDS',
      createdAt: new Date('2024-02-05').toISOString()
    },
    {
      id: 'asset-9', companyId: 2, name: 'Serveur RDP Télétravail', type: 'web_server',
      ip: '192.168.1.50', os: 'Windows Server 2022', criticality: 'high', internetFacing: true,
      lastPatch: '2024-07-10', notes: 'Accès distant personnel soignant',
      createdAt: new Date('2024-02-10').toISOString()
    },
    {
      id: 'asset-10', companyId: 3, name: 'Plateforme EDI', type: 'business_app',
      ip: '172.16.1.10', os: 'Ubuntu 20.04', criticality: 'high', internetFacing: true,
      lastPatch: '2024-06-15', notes: 'Échange de données avec partenaires logistiques',
      createdAt: new Date('2024-03-01').toISOString()
    },
    {
      id: 'asset-11', companyId: 3, name: 'Firewall périmètre', type: 'firewall',
      ip: '172.16.0.1', os: 'pfSense 2.7', criticality: 'critical', internetFacing: true,
      lastPatch: '2024-11-20', notes: 'Périmètre DMZ',
      createdAt: new Date('2024-03-01').toISOString()
    }
  ],

  vulnerabilities: [
    {
      id: 'vuln-1', companyId: 1, assetId: 'asset-1',
      title: 'SSL/TLS version obsolète (TLS 1.0)', type: 'outdated_software', severity: 'high',
      cvss: 7.4, cve: 'CVE-2021-3449', status: 'open',
      description: 'Le serveur accepte encore des connexions TLS 1.0, exposant les échanges à des attaques POODLE et BEAST.',
      remediation: 'Désactiver TLS 1.0 et 1.1, forcer TLS 1.3 minimum.',
      discoveredAt: new Date('2024-11-15').toISOString()
    },
    {
      id: 'vuln-2', companyId: 1, assetId: 'asset-2',
      title: 'Mot de passe par défaut sur compte admin', type: 'weak_password', severity: 'critical',
      cvss: 9.8, cve: null, status: 'open',
      description: "Plusieurs comptes d'administration utilisent encore les identifiants constructeur d'origine.",
      remediation: 'Forcer le changement immédiat, activer MFA.',
      discoveredAt: new Date('2024-11-20').toISOString()
    },
    {
      id: 'vuln-3', companyId: 1, assetId: 'asset-4',
      title: 'Port SSH exposé sur Internet (port 22)', type: 'exposed_port', severity: 'high',
      cvss: 7.5, cve: null, status: 'open',
      description: 'Le port SSH est accessible depuis Internet sans restriction IP.',
      remediation: "Restreindre l'accès SSH aux seules IP de l'entreprise, déployer fail2ban.",
      discoveredAt: new Date('2024-11-18').toISOString()
    },
    {
      id: 'vuln-4', companyId: 1, assetId: 'asset-2',
      title: 'Absence de sauvegarde chiffrée hors-site', type: 'no_backup', severity: 'medium',
      cvss: 5.9, cve: null, status: 'open',
      description: "Les sauvegardes sont stockées uniquement en local, sans chiffrement.",
      remediation: 'Mettre en place un plan 3-2-1.',
      discoveredAt: new Date('2024-11-22').toISOString()
    },
    {
      id: 'vuln-5', companyId: 1, assetId: 'asset-4',
      title: 'Firmware routeur non mis à jour (CVE critique)', type: 'outdated_software', severity: 'critical',
      cvss: 9.1, cve: 'CVE-2023-20198', status: 'in_progress',
      description: "Le firmware du routeur Cisco présente une vulnérabilité critique RCE.",
      remediation: 'Appliquer immédiatement le patch Cisco IOS 15.2(7)E6.',
      discoveredAt: new Date('2024-11-10').toISOString()
    },
    {
      id: 'vuln-6', companyId: 1, assetId: 'asset-1',
      title: 'Injection SQL dans le formulaire de recherche', type: 'exposed_port', severity: 'critical',
      cvss: 9.3, cve: null, status: 'open',
      description: "Le paramètre de recherche du portail client n'est pas sanitisé.",
      remediation: 'Utiliser des requêtes paramétrées, mettre en place un WAF.',
      discoveredAt: new Date('2024-12-01').toISOString()
    },
    {
      id: 'vuln-7', companyId: 2, assetId: 'asset-7',
      title: 'API FHIR sans authentification OAuth2', type: 'exposed_port', severity: 'critical',
      cvss: 9.6, cve: null, status: 'open',
      description: "L'API FHIR expose des données patients sans vérification de token OAuth2.",
      remediation: 'Implémenter SMART on FHIR avec OAuth2/OIDC obligatoire.',
      discoveredAt: new Date('2024-11-25').toISOString()
    },
    {
      id: 'vuln-8', companyId: 2, assetId: 'asset-9',
      title: 'RDP exposé sans NLA ni VPN', type: 'exposed_port', severity: 'critical',
      cvss: 9.0, cve: 'CVE-2019-0708', status: 'open',
      description: "Le serveur RDP est exposé directement sur Internet sans Network Level Authentication.",
      remediation: 'Mettre le RDP derrière un VPN, activer NLA, restreindre aux IP connues.',
      discoveredAt: new Date('2024-11-28').toISOString()
    },
    {
      id: 'vuln-9', companyId: 2, assetId: 'asset-8',
      title: 'Chiffrement base de données patients insuffisant', type: 'misconfiguration', severity: 'high',
      cvss: 8.1, cve: null, status: 'in_progress',
      description: "Les colonnes sensibles (DPI, diagnostics) ne sont pas chiffrées au niveau colonne.",
      remediation: 'Activer Oracle TDE ou chiffrement applicatif AES-256 sur les colonnes sensibles.',
      discoveredAt: new Date('2024-12-03').toISOString()
    },
    {
      id: 'vuln-10', companyId: 3, assetId: 'asset-10',
      title: 'EDI sans validation des entrées XML', type: 'outdated_software', severity: 'high',
      cvss: 7.8, cve: null, status: 'open',
      description: "La plateforme EDI accepte des payloads XML sans validation de schéma, exposant à XXE.",
      remediation: 'Activer la validation XSD et désactiver les entités externes XML.',
      discoveredAt: new Date('2024-12-05').toISOString()
    },
    {
      id: 'vuln-11', companyId: 3, assetId: 'asset-10',
      title: 'Certificat SSL expiré sur le service EDI', type: 'outdated_software', severity: 'medium',
      cvss: 5.4, cve: null, status: 'open',
      description: "Le certificat SSL du service EDI est expiré depuis 14 jours.",
      remediation: 'Renouveler le certificat Let\'s Encrypt et automatiser le renouvellement.',
      discoveredAt: new Date('2024-12-10').toISOString()
    }
  ],

  analysisHistory: [
    { id: uuidv4(), companyId: 1, score: 58, level: 'high', timestamp: new Date('2024-10-01').toISOString(), assetsCount: 5, vulnerabilitiesCount: 4 },
    { id: uuidv4(), companyId: 1, score: 65, level: 'high', timestamp: new Date('2024-10-15').toISOString(), assetsCount: 5, vulnerabilitiesCount: 5 },
    { id: uuidv4(), companyId: 1, score: 72, level: 'critical', timestamp: new Date('2024-11-01').toISOString(), assetsCount: 6, vulnerabilitiesCount: 5 },
    { id: uuidv4(), companyId: 1, score: 68, level: 'high', timestamp: new Date('2024-11-15').toISOString(), assetsCount: 6, vulnerabilitiesCount: 6 },
    { id: uuidv4(), companyId: 2, score: 80, level: 'critical', timestamp: new Date('2024-11-10').toISOString(), assetsCount: 3, vulnerabilitiesCount: 3 },
    { id: uuidv4(), companyId: 3, score: 44, level: 'medium', timestamp: new Date('2024-11-20').toISOString(), assetsCount: 2, vulnerabilitiesCount: 2 }
  ],

  notifications: []
}
