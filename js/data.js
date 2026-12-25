/* ============================================================
   SupportPro — Centralized Data Store & Persistence (localStorage)
   ============================================================ */

(function () {
  const STORAGE_KEY = 'supportpro_data_v1';

  const CATEGORIES = [
    'Hardware Issue',
    'Software Issue',
    'Network Problem',
    'Mobile Support',
    'Security Issue',
    'Email Support'
  ];

  const PRIORITIES = ['Critical', 'High', 'Medium', 'Low', 'Informational'];

  const STATUSES = ['New', 'In Progress', 'Waiting', 'Resolved', 'Closed'];

  const AVATAR_COLORS = [
    '#DC2626', '#2563EB', '#16A34A', '#7C3AED', '#EA580C',
    '#0891B2', '#DB2777', '#4F46E5', '#0D9488', '#CA8A04'
  ];

  function hoursAgo(h) {
    return new Date(Date.now() - h * 3600 * 1000).toISOString();
  }
  function hoursFromNow(h) {
    return new Date(Date.now() + h * 3600 * 1000).toISOString();
  }
  function daysAgo(d, hourOffset = 0) {
    return new Date(Date.now() - (d * 24 + hourOffset) * 3600 * 1000).toISOString();
  }

  function createSeedData() {
    return {
      counters: {
        ticket: 1018,
        customer: 208,
        agent: 306,
        article: 408,
        feedback: 510,
        chat: 605,
        notification: 706,
        user: 804
      },

      users: [
        {
          id: 'USR-801',
          name: 'Alex Rivera',
          email: 'admin@supportpro.io',
          password: 'admin123',
          role: 'Admin',
          title: 'Head of Technical Support',
          color: '#DC2626',
          createdAt: daysAgo(180)
        },
        {
          id: 'USR-802',
          name: 'Sarah Chen',
          email: 'sarah@supportpro.io',
          password: 'agent123',
          role: 'Agent',
          agentId: 'AGT-301',
          title: 'Senior Support Engineer',
          color: '#2563EB',
          createdAt: daysAgo(160)
        },
        {
          id: 'USR-803',
          name: 'Marcus Johnson',
          email: 'marcus@supportpro.io',
          password: 'agent123',
          role: 'Agent',
          agentId: 'AGT-302',
          title: 'Network Specialist',
          color: '#16A34A',
          createdAt: daysAgo(140)
        },
        {
          id: 'USR-804',
          name: 'John Carter',
          email: 'john@acme.com',
          password: 'customer123',
          role: 'Customer',
          company: 'Acme Corp',
          color: '#7C3AED',
          createdAt: daysAgo(90)
        }
      ],

      agents: [
        {
          id: 'AGT-301',
          name: 'Sarah Chen',
          email: 'sarah@supportpro.io',
          role: 'Senior Support Engineer',
          department: 'Software & Cloud',
          status: 'Online',
          baseRating: 4.9,
          color: '#2563EB',
          joinedAt: daysAgo(320)
        },
        {
          id: 'AGT-302',
          name: 'Marcus Johnson',
          email: 'marcus@supportpro.io',
          role: 'Network Specialist',
          department: 'Infrastructure',
          status: 'Online',
          baseRating: 4.7,
          color: '#16A34A',
          joinedAt: daysAgo(290)
        },
        {
          id: 'AGT-303',
          name: 'Priya Patel',
          email: 'priya@supportpro.io',
          role: 'Security Analyst',
          department: 'Cybersecurity',
          status: 'Busy',
          baseRating: 4.8,
          color: '#DC2626',
          joinedAt: daysAgo(250)
        },
        {
          id: 'AGT-304',
          name: 'David Kim',
          email: 'david@supportpro.io',
          role: 'Mobile & Endpoint Lead',
          department: 'Device Support',
          status: 'Online',
          baseRating: 4.6,
          color: '#7C3AED',
          joinedAt: daysAgo(210)
        },
        {
          id: 'AGT-305',
          name: 'Elena Brooks',
          email: 'elena@supportpro.io',
          role: 'Hardware Technician',
          department: 'Hardware Ops',
          status: 'Away',
          baseRating: 4.5,
          color: '#EA580C',
          joinedAt: daysAgo(170)
        },
        {
          id: 'AGT-306',
          name: 'Omar Hassan',
          email: 'omar@supportpro.io',
          role: 'Email & Cloud Support',
          department: 'Messaging',
          status: 'Offline',
          baseRating: 4.7,
          color: '#0891B2',
          joinedAt: daysAgo(130)
        }
      ],

      customers: [
        {
          id: 'CUS-201',
          name: 'John Carter',
          email: 'john@acme.com',
          phone: '+1 (555) 234-8901',
          company: 'Acme Corp',
          status: 'VIP',
          registeredAt: daysAgo(180),
          color: '#7C3AED'
        },
        {
          id: 'CUS-202',
          name: 'Sophia Martinez',
          email: 'sophia@globex.io',
          phone: '+1 (555) 345-7721',
          company: 'Globex Systems',
          status: 'Active',
          registeredAt: daysAgo(145),
          color: '#DB2777'
        },
        {
          id: 'CUS-203',
          name: 'Liam O\'Connor',
          email: 'liam@initech.com',
          phone: '+1 (555) 456-1190',
          company: 'Initech Solutions',
          status: 'VIP',
          registeredAt: daysAgo(132),
          color: '#0891B2'
        },
        {
          id: 'CUS-204',
          name: 'Maya Lin',
          email: 'maya@vertexlabs.ai',
          phone: '+1 (555) 567-3342',
          company: 'Vertex Labs',
          status: 'Active',
          registeredAt: daysAgo(110),
          color: '#16A34A'
        },
        {
          id: 'CUS-205',
          name: 'Noah Williams',
          email: 'noah@northstar.co',
          phone: '+1 (555) 678-9023',
          company: 'Northstar Retail',
          status: 'Active',
          registeredAt: daysAgo(92),
          color: '#EA580C'
        },
        {
          id: 'CUS-206',
          name: 'Ava Robinson',
          email: 'ava@brighthealth.org',
          phone: '+1 (555) 789-4410',
          company: 'BrightHealth Clinic',
          status: 'VIP',
          registeredAt: daysAgo(75),
          color: '#DC2626'
        },
        {
          id: 'CUS-207',
          name: 'Ethan Brooks',
          email: 'ethan@summitfin.com',
          phone: '+1 (555) 890-2285',
          company: 'Summit Finance',
          status: 'Active',
          registeredAt: daysAgo(50),
          color: '#4F46E5'
        },
        {
          id: 'CUS-208',
          name: 'Chloe Bennett',
          email: 'chloe@pulsemedia.net',
          phone: '+1 (555) 901-6674',
          company: 'Pulse Media',
          status: 'Inactive',
          registeredAt: daysAgo(34),
          color: '#CA8A04'
        }
      ],

      tickets: [
        {
          id: 'TKT-1018',
          title: 'Production firewall blocking outbound webhook API',
          customerName: 'Ava Robinson',
          customerEmail: 'ava@brighthealth.org',
          category: 'Security Issue',
          priority: 'Critical',
          description: 'Since this morning’s policy push, all outbound HTTPS webhooks to our billing partner return 504 timeouts. Patient invoicing is halted.',
          assignedAgentId: 'AGT-303',
          status: 'In Progress',
          escalated: true,
          escalationReason: 'SLA breach imminent — revenue-impacting outage for VIP healthcare client.',
          createdAt: hoursAgo(6),
          updatedAt: hoursAgo(1),
          firstResponseAt: hoursAgo(5.4),
          slaDeadline: hoursAgo(2), // Overdue
          resolvedAt: null,
          comments: [
            { id: 'CMT-1', author: 'Ava Robinson', role: 'Customer', text: 'Confirmed this affects all EU and US webhook endpoints.', internal: false, system: false, createdAt: hoursAgo(5.8) },
            { id: 'CMT-2', author: 'Priya Patel', role: 'Agent', text: 'Identified updated egress rule blocking port 8443. Coordinating rollback with NetOps.', internal: true, system: false, createdAt: hoursAgo(3.2) },
            { id: 'CMT-3', author: 'System', role: 'System', text: 'Ticket escalated to Critical priority management queue.', internal: false, system: true, createdAt: hoursAgo(2.5) }
          ]
        },
        {
          id: 'TKT-1017',
          title: 'Unable to sync corporate Exchange email on iPhone 15',
          customerName: 'John Carter',
          customerEmail: 'john@acme.com',
          category: 'Email Support',
          priority: 'High',
          description: 'After upgrading to iOS 18, the native Mail app keeps prompting for my OAuth password and fails to fetch new messages.',
          assignedAgentId: 'AGT-306',
          status: 'New',
          escalated: false,
          escalationReason: '',
          createdAt: hoursAgo(3),
          updatedAt: hoursAgo(3),
          firstResponseAt: null,
          slaDeadline: hoursFromNow(5),
          resolvedAt: null,
          comments: [
            { id: 'CMT-4', author: 'John Carter', role: 'Customer', text: 'Tried removing and re-adding the account twice with no luck.', internal: false, system: false, createdAt: hoursAgo(2.8) }
          ]
        },
        {
          id: 'TKT-1016',
          title: 'Main office fiber switch experiencing packet loss',
          customerName: 'Liam O\'Connor',
          customerEmail: 'liam@initech.com',
          category: 'Network Problem',
          priority: 'Critical',
          description: 'Core switch SW-02 on Floor 4 is dropping ~18% of packets during peak hours. VoIP calls are stuttering heavily.',
          assignedAgentId: 'AGT-302',
          status: 'In Progress',
          escalated: true,
          escalationReason: 'Multiple departments impacted; hardware replacement on standby.',
          createdAt: hoursAgo(9),
          updatedAt: hoursAgo(0.8),
          firstResponseAt: hoursAgo(8.5),
          slaDeadline: hoursFromNow(1.5),
          resolvedAt: null,
          comments: [
            { id: 'CMT-5', author: 'Marcus Johnson', role: 'Agent', text: 'Running interface diagnostics on port Gi1/0/24. High CRC error count observed.', internal: false, system: false, createdAt: hoursAgo(6) },
            { id: 'CMT-6', author: 'Marcus Johnson', role: 'Agent', text: 'Spare SFP transceiver located in server closet B.', internal: true, system: false, createdAt: hoursAgo(2) }
          ]
        },
        {
          id: 'TKT-1015',
          title: 'Workstation docking station dual-monitor flicker',
          customerName: 'John Carter',
          customerEmail: 'john@acme.com',
          category: 'Hardware Issue',
          priority: 'Medium',
          description: 'External 4K DisplayPort monitor intermittently turns black for 2 seconds when connected through the USB-C dock.',
          assignedAgentId: 'AGT-305',
          status: 'Waiting',
          escalated: false,
          escalationReason: '',
          createdAt: hoursAgo(28),
          updatedAt: hoursAgo(12),
          firstResponseAt: hoursAgo(25),
          slaDeadline: hoursFromNow(20),
          resolvedAt: null,
          comments: [
            { id: 'CMT-7', author: 'Elena Brooks', role: 'Agent', text: 'Requested firmware version of the Thunderbolt dock and cable length.', internal: false, system: false, createdAt: hoursAgo(20) }
          ]
        },
        {
          id: 'TKT-1014',
          title: 'SSO login loop inside CRM web application',
          customerName: 'Sophia Martinez',
          customerEmail: 'sophia@globex.io',
          category: 'Software Issue',
          priority: 'High',
          description: 'Sales team members get redirected back to the SAML login screen endlessly on Chrome 130.',
          assignedAgentId: 'AGT-301',
          status: 'In Progress',
          escalated: false,
          escalationReason: '',
          createdAt: daysAgo(1, 4),
          updatedAt: hoursAgo(4),
          firstResponseAt: daysAgo(1, 2.5),
          slaDeadline: hoursAgo(4), // Overdue
          resolvedAt: null,
          comments: [
            { id: 'CMT-8', author: 'Sarah Chen', role: 'Agent', text: 'Reproduced in incognito mode; investigating SameSite cookie attributes after IdP update.', internal: false, system: false, createdAt: hoursAgo(10) }
          ]
        },
        {
          id: 'TKT-1013',
          title: 'MDM enrollment fails on new Android tablets',
          customerName: 'Noah Williams',
          customerEmail: 'noah@northstar.co',
          category: 'Mobile Support',
          priority: 'Medium',
          description: 'Five newly procured Galaxy Tab S9 units fail QR enrollment with error code 0x80180014.',
          assignedAgentId: 'AGT-304',
          status: 'New',
          escalated: false,
          escalationReason: '',
          createdAt: hoursAgo(5),
          updatedAt: hoursAgo(5),
          firstResponseAt: null,
          slaDeadline: hoursFromNow(19),
          resolvedAt: null,
          comments: []
        },
        {
          id: 'TKT-1012',
          title: 'Suspicious phishing email bypassed spam filter',
          customerName: 'Ethan Brooks',
          customerEmail: 'ethan@summitfin.com',
          category: 'Security Issue',
          priority: 'High',
          description: 'Three employees in Accounting received an urgent fake wire-transfer invoice from a lookalike domain.',
          assignedAgentId: 'AGT-303',
          status: 'Resolved',
          escalated: false,
          escalationReason: '',
          createdAt: daysAgo(2, 6),
          updatedAt: daysAgo(1, 2),
          firstResponseAt: daysAgo(2, 5.2),
          slaDeadline: daysAgo(1, 18),
          resolvedAt: daysAgo(1, 2),
          comments: [
            { id: 'CMT-9', author: 'Priya Patel', role: 'Agent', text: 'Blocked sender domain globally, purged messages from all mailboxes, and added DMARC quarantine rule.', internal: false, system: false, createdAt: daysAgo(1, 2) }
          ]
        },
        {
          id: 'TKT-1011',
          title: 'Request to upgrade RAM on design workstation',
          customerName: 'Chloe Bennett',
          customerEmail: 'chloe@pulsemedia.net',
          category: 'Hardware Issue',
          priority: 'Low',
          description: 'Video editing workstation frequently hits 96% memory utilization. Requesting upgrade from 32GB to 64GB.',
          assignedAgentId: 'AGT-305',
          status: 'Resolved',
          escalated: false,
          escalationReason: '',
          createdAt: daysAgo(4),
          updatedAt: daysAgo(2),
          firstResponseAt: daysAgo(3, 20),
          slaDeadline: daysAgo(1),
          resolvedAt: daysAgo(2),
          comments: [
            { id: 'CMT-10', author: 'Elena Brooks', role: 'Agent', text: 'Installed matched 64GB DDR5 kit and ran MemTest86 cleanly.', internal: false, system: false, createdAt: daysAgo(2) }
          ]
        },
        {
          id: 'TKT-1010',
          title: 'VPN client disconnects every 30 minutes on macOS',
          customerName: 'Maya Lin',
          customerEmail: 'maya@vertexlabs.ai',
          category: 'Network Problem',
          priority: 'Medium',
          description: 'Remote engineers using macOS Sequoia experience silent tunnel drops requiring manual reconnect.',
          assignedAgentId: 'AGT-302',
          status: 'Resolved',
          escalated: false,
          escalationReason: '',
          createdAt: daysAgo(6),
          updatedAt: daysAgo(5),
          firstResponseAt: daysAgo(5, 22),
          slaDeadline: daysAgo(4),
          resolvedAt: daysAgo(5),
          comments: [
            { id: 'CMT-11', author: 'Marcus Johnson', role: 'Agent', text: 'Updated keepalive interval and pushed VPN profile v4.2.', internal: false, system: false, createdAt: daysAgo(5) }
          ]
        },
        {
          id: 'TKT-1009',
          title: 'How to enable automated weekly CSV exports?',
          customerName: 'John Carter',
          customerEmail: 'john@acme.com',
          category: 'Software Issue',
          priority: 'Informational',
          description: 'Looking for documentation on scheduling automated report exports to our operations mailbox.',
          assignedAgentId: 'AGT-301',
          status: 'Closed',
          escalated: false,
          escalationReason: '',
          createdAt: daysAgo(9),
          updatedAt: daysAgo(8),
          firstResponseAt: daysAgo(8, 22),
          slaDeadline: daysAgo(6),
          resolvedAt: daysAgo(8),
          comments: [
            { id: 'CMT-12', author: 'Sarah Chen', role: 'Agent', text: 'Shared step-by-step guide and Knowledge Base link KB-402.', internal: false, system: false, createdAt: daysAgo(8) }
          ]
        },
        {
          id: 'TKT-1008',
          title: 'Shared mailbox permissions missing for new hire',
          customerName: 'Sophia Martinez',
          customerEmail: 'sophia@globex.io',
          category: 'Email Support',
          priority: 'Low',
          description: 'New support coordinator needs Full Access and Send As permissions for support@globex.io.',
          assignedAgentId: 'AGT-306',
          status: 'Closed',
          escalated: false,
          escalationReason: '',
          createdAt: daysAgo(15),
          updatedAt: daysAgo(14),
          firstResponseAt: daysAgo(14, 21),
          slaDeadline: daysAgo(12),
          resolvedAt: daysAgo(14),
          comments: []
        },
        {
          id: 'TKT-1007',
          title: 'Company iOS app crashes on PDF attachment open',
          customerName: 'Ava Robinson',
          customerEmail: 'ava@brighthealth.org',
          category: 'Mobile Support',
          priority: 'High',
          description: 'Tapping lab result PDFs larger than 5MB immediately crashes the mobile app back to the home screen.',
          assignedAgentId: 'AGT-304',
          status: 'Resolved',
          escalated: false,
          escalationReason: '',
          createdAt: daysAgo(22),
          updatedAt: daysAgo(20),
          firstResponseAt: daysAgo(21, 20),
          slaDeadline: daysAgo(19),
          resolvedAt: daysAgo(20),
          comments: []
        },
        {
          id: 'TKT-1006',
          title: 'Thermal printer jamming on warehouse shipping lane 2',
          customerName: 'Noah Williams',
          customerEmail: 'noah@northstar.co',
          category: 'Hardware Issue',
          priority: 'High',
          description: 'Zebra label printer skips every third label and displays a media calibration warning.',
          assignedAgentId: 'AGT-305',
          status: 'Closed',
          escalated: false,
          escalationReason: '',
          createdAt: daysAgo(38),
          updatedAt: daysAgo(37),
          firstResponseAt: daysAgo(37, 22),
          slaDeadline: daysAgo(36),
          resolvedAt: daysAgo(37),
          comments: []
        },
        {
          id: 'TKT-1005',
          title: 'MFA token reset required for CFO account',
          customerName: 'Ethan Brooks',
          customerEmail: 'ethan@summitfin.com',
          category: 'Security Issue',
          priority: 'Medium',
          description: 'User replaced lost smartphone and needs Authenticator app re-bound after identity verification.',
          assignedAgentId: 'AGT-303',
          status: 'Closed',
          escalated: false,
          escalationReason: '',
          createdAt: daysAgo(45),
          updatedAt: daysAgo(44, 18),
          firstResponseAt: daysAgo(44, 23),
          slaDeadline: daysAgo(43),
          resolvedAt: daysAgo(44, 18),
          comments: []
        },
        {
          id: 'TKT-1004',
          title: 'Database backup agent failing nightly incremental job',
          customerName: 'Liam O\'Connor',
          customerEmail: 'liam@initech.com',
          category: 'Software Issue',
          priority: 'Critical',
          description: 'Backup verification emails flagged exit code 127 after latest Linux kernel patch.',
          assignedAgentId: 'AGT-301',
          status: 'Resolved',
          escalated: false,
          escalationReason: '',
          createdAt: daysAgo(68),
          updatedAt: daysAgo(67, 16),
          firstResponseAt: daysAgo(67, 23),
          slaDeadline: daysAgo(67),
          resolvedAt: daysAgo(67, 16),
          comments: []
        },
        {
          id: 'TKT-1003',
          title: 'Guest Wi-Fi captive portal certificate expired',
          customerName: 'Maya Lin',
          customerEmail: 'maya@vertexlabs.ai',
          category: 'Network Problem',
          priority: 'Medium',
          description: 'Visitors receive an untrusted SSL warning when joining the Vertex-Guest wireless network.',
          assignedAgentId: 'AGT-302',
          status: 'Closed',
          escalated: false,
          escalationReason: '',
          createdAt: daysAgo(98),
          updatedAt: daysAgo(97, 12),
          firstResponseAt: daysAgo(97, 21),
          slaDeadline: daysAgo(96),
          resolvedAt: daysAgo(97, 12),
          comments: []
        },
        {
          id: 'TKT-1002',
          title: 'Outlook desktop freezes when searching archived folders',
          customerName: 'John Carter',
          customerEmail: 'john@acme.com',
          category: 'Email Support',
          priority: 'Low',
          description: 'Searching emails older than 2 years causes Outlook 365 to hang for 40+ seconds.',
          assignedAgentId: 'AGT-306',
          status: 'Closed',
          escalated: false,
          escalationReason: '',
          createdAt: daysAgo(125),
          updatedAt: daysAgo(124),
          firstResponseAt: daysAgo(124, 20),
          slaDeadline: daysAgo(122),
          resolvedAt: daysAgo(124),
          comments: []
        },
        {
          id: 'TKT-1001',
          title: 'Quarterly security compliance audit questionnaire',
          customerName: 'Liam O\'Connor',
          customerEmail: 'liam@initech.com',
          category: 'Security Issue',
          priority: 'Informational',
          description: 'Please provide SOC2 Type II attestation summary and encryption-at-rest documentation.',
          assignedAgentId: 'AGT-303',
          status: 'Closed',
          escalated: false,
          escalationReason: '',
          createdAt: daysAgo(155),
          updatedAt: daysAgo(153),
          firstResponseAt: daysAgo(154, 18),
          slaDeadline: daysAgo(150),
          resolvedAt: daysAgo(153),
          comments: []
        }
      ],

      chats: [
        {
          id: 'CHT-601',
          customerName: 'Ava Robinson',
          customerEmail: 'ava@brighthealth.org',
          company: 'BrightHealth Clinic',
          online: true,
          unread: 2,
          color: '#DC2626',
          lastActive: '2m ago',
          messages: [
            { id: 'M-1', sender: 'customer', text: 'Hi team, do we have an ETA on the webhook firewall rollback for TKT-1018?', time: '09:02 AM' },
            { id: 'M-2', sender: 'agent', text: 'Hi Ava! Priya is actively working with NetOps to revert port 8443 egress rules.', time: '09:04 AM' },
            { id: 'M-3', sender: 'customer', text: 'Great, please keep me posted as soon as test pings return 200 OK.', time: '09:06 AM' },
            { id: 'M-4', sender: 'customer', text: 'Our billing coordinator is standing by to retry the batch.', time: '09:07 AM' }
          ]
        },
        {
          id: 'CHT-602',
          customerName: 'John Carter',
          customerEmail: 'john@acme.com',
          company: 'Acme Corp',
          online: true,
          unread: 1,
          color: '#7C3AED',
          lastActive: '14m ago',
          messages: [
            { id: 'M-5', sender: 'customer', text: 'Hello! I opened TKT-1017 about Exchange Mail not syncing on iOS 18.', time: '08:48 AM' },
            { id: 'M-6', sender: 'agent', text: 'Hi John! Let’s check whether Modern Auth (OAuth2) is enabled on your profile.', time: '08:51 AM' },
            { id: 'M-7', sender: 'customer', text: 'I’m not sure where to check that setting in iPhone Mail.', time: '08:53 AM' }
          ]
        },
        {
          id: 'CHT-603',
          customerName: 'Sophia Martinez',
          customerEmail: 'sophia@globex.io',
          company: 'Globex Systems',
          online: true,
          unread: 0,
          color: '#DB2777',
          lastActive: '42m ago',
          messages: [
            { id: 'M-8', sender: 'customer', text: 'Thanks for jumping on the CRM SSO redirect issue so quickly!', time: '08:15 AM' },
            { id: 'M-9', sender: 'agent', text: 'You’re welcome! Clearing third-party cookie flags temporarily unblocks login while we patch.', time: '08:18 AM' }
          ]
        },
        {
          id: 'CHT-604',
          customerName: 'Liam O\'Connor',
          customerEmail: 'liam@initech.com',
          company: 'Initech Solutions',
          online: false,
          unread: 0,
          color: '#0891B2',
          lastActive: '2h ago',
          messages: [
            { id: 'M-10', sender: 'agent', text: 'We located a spare SFP transceiver and will swap port Gi1/0/24 during lunch.', time: '07:12 AM' },
            { id: 'M-11', sender: 'customer', text: 'Sounds good, I’ll notify the Floor 4 team leads.', time: '07:15 AM' }
          ]
        },
        {
          id: 'CHT-605',
          customerName: 'Maya Lin',
          customerEmail: 'maya@vertexlabs.ai',
          company: 'Vertex Labs',
          online: false,
          unread: 0,
          color: '#16A34A',
          lastActive: 'Yesterday',
          messages: [
            { id: 'M-12', sender: 'customer', text: 'The new VPN profile v4.2 completely fixed the disconnects. Thank you!', time: 'Yesterday' },
            { id: 'M-13', sender: 'agent', text: 'Glad to hear that, Maya! Feel free to leave a quick rating on the ticket.', time: 'Yesterday' }
          ]
        }
      ],

      articles: [
        {
          id: 'KB-401',
          title: 'Fixing Dual-Monitor Flickering on USB-C Docking Stations',
          category: 'Hardware Issue',
          summary: 'Step-by-step guide to resolving intermittent black screens caused by dock firmware, bandwidth limits, or defective DisplayPort cables.',
          content: '1. Power-cycle the dock: Unplug power and laptop USB-C cable for 30 seconds.\n\n2. Update dock firmware: Visit the manufacturer support portal and install the latest Thunderbolt/USB-C controller firmware.\n\n3. Check refresh rate & scaling: Lower both external monitors to 60Hz temporarily to test Display Stream Compression (DSC) stability.\n\n4. Replace cables: Use certified VESA DisplayPort 1.4 cables under 2 meters long.\n\n5. Update GPU drivers: Install the latest Intel/AMD/NVIDIA graphics package and reboot.',
          views: 1284,
          helpful: 142,
          notHelpful: 6,
          author: 'Elena Brooks',
          updatedAt: daysAgo(5)
        },
        {
          id: 'KB-402',
          title: 'Scheduling Automated CSV Exports in SupportPro & CRM',
          category: 'Software Issue',
          summary: 'Learn how to configure recurring weekly CSV and PDF summary exports for operations leadership.',
          content: '1. Navigate to the Reports module from the left sidebar.\n\n2. Select your desired report template (Ticket Summary, Agent Performance, Customer Activity, or Monthly Support).\n\n3. Choose a date range filter to scope the exported dataset.\n\n4. Click Export CSV for spreadsheet-ready data or Export PDF for executive distribution.\n\n5. Tip: Bookmark your favorite date filters for quick recurring Monday morning reviews.',
          views: 942,
          helpful: 98,
          notHelpful: 4,
          author: 'Sarah Chen',
          updatedAt: daysAgo(9)
        },
        {
          id: 'KB-403',
          title: 'Diagnosing Intermittent Packet Loss & VPN Drops',
          category: 'Network Problem',
          summary: 'Run quick ping, traceroute, and MTU diagnostics to isolate Wi-Fi interference vs. upstream ISP packet loss.',
          content: '1. Test wired vs. wireless: Connect via Ethernet if available to rule out local Wi-Fi congestion.\n\n2. Run continuous ping test: Execute ping -t 8.8.8.8 (Windows) or ping 8.8.8.8 (macOS/Linux) for 2 minutes.\n\n3. Check MTU size: VPN tunnels often drop oversized frames. Lower MTU to 1400 bytes if TLS handshakes hang.\n\n4. Inspect DNS resolution: Switch temporarily to 1.1.1.1 or corporate internal DNS resolvers.\n\n5. Capture diagnostic logs and attach them to your Network Problem ticket.',
          views: 1610,
          helpful: 204,
          notHelpful: 11,
          author: 'Marcus Johnson',
          updatedAt: daysAgo(3)
        },
        {
          id: 'KB-404',
          title: 'Resolving Exchange & OAuth Sync Loops on iOS 18',
          category: 'Email Support',
          summary: 'Fix repeated password prompts and stuck inbox syncing after major iOS or macOS updates.',
          content: '1. Remove the Exchange account: Go to Settings > Apps > Mail > Mail Accounts > Delete Account.\n\n2. Restart your iPhone completely to clear cached OAuth tokens.\n\n3. Re-add the account selecting Microsoft Exchange and complete Modern Authentication (MFA prompt).\n\n4. Confirm Mail Sync window is set to 1 Month or Unlimited.\n\n5. If error persists, verify your device is compliant inside the MDM portal.',
          views: 1120,
          helpful: 163,
          notHelpful: 9,
          author: 'Omar Hassan',
          updatedAt: daysAgo(2)
        },
        {
          id: 'KB-405',
          title: 'How to Report & Contain Suspected Phishing Emails',
          category: 'Security Issue',
          summary: 'Immediate actions employees should take when receiving suspicious invoices, password reset links, or urgent wire requests.',
          content: '1. Do NOT click links, download attachments, or reply to the sender.\n\n2. Inspect the true sender domain carefully for lookalike characters (e.g., rn instead of m).\n\n3. Forward the email as an attachment (or click Report Phish) to the Security Operations team.\n\n4. If you accidentally entered credentials, reset your password immediately and revoke active sessions.\n\n5. Open a Critical Security Issue ticket so analysts can purge the email organization-wide.',
          views: 2150,
          helpful: 312,
          notHelpful: 5,
          author: 'Priya Patel',
          updatedAt: daysAgo(1)
        },
        {
          id: 'KB-406',
          title: 'Android & iOS MDM Enrollment Troubleshooting',
          category: 'Mobile Support',
          summary: 'Fix QR code enrollment errors (including 0x80180014), certificate prompts, and Wi-Fi proxy blocks.',
          content: '1. Confirm date and time are set to Automatic on the mobile device.\n\n2. Connect to an unrestricted network during initial setup (avoid guest captive portals).\n\n3. Factory reset previously enrolled devices before scanning a fresh corporate QR code.\n\n4. Verify an active MDM license is assigned to the user account.\n\n5. Collect device serial number / IMEI before escalating to Mobile Support.',
          views: 785,
          helpful: 87,
          notHelpful: 7,
          author: 'David Kim',
          updatedAt: daysAgo(11)
        },
        {
          id: 'KB-407',
          title: 'Fixing Outlook Search Indexing Delays & Freezes',
          category: 'Email Support',
          summary: 'Rebuild Windows Search index and trim oversized OST files to restore instant email search.',
          content: '1. Close Outlook completely and wait 10 seconds.\n\n2. Open Control Panel > Indexing Options > Advanced > Rebuild.\n\n3. In Outlook Account Settings, adjust "Mail to keep offline" from All to 12 Months.\n\n4. Disable outdated third-party COM add-ins via File > Options > Add-ins.\n\n5. Restart Outlook and allow indexing to finish in the background.',
          views: 640,
          helpful: 72,
          notHelpful: 3,
          author: 'Omar Hassan',
          updatedAt: daysAgo(18)
        },
        {
          id: 'KB-408',
          title: 'Resolving SAML / SSO Login Redirect Loops in Chrome',
          category: 'Software Issue',
          summary: 'Quick steps to resolve infinite authentication redirects caused by stale cookies or clock skew.',
          content: '1. Open an Incognito window and attempt signing in again.\n\n2. Clear cookies strictly for your company SSO domain and the target application.\n\n3. Ensure system clock is synchronized with NTP (skew > 3 minutes invalidates SAML assertions).\n\n4. Check that third-party cookie blocking exceptions include the identity provider URL.',
          views: 890,
          helpful: 118,
          notHelpful: 4,
          author: 'Sarah Chen',
          updatedAt: daysAgo(4)
        }
      ],

      faqs: [
        {
          id: 'FAQ-1',
          q: 'How are SLA deadlines calculated for each priority level?',
          a: 'SLA targets are assigned automatically based on priority: Critical (4 hours), High (8 hours), Medium (24 hours), Low (48 hours), and Informational (72 hours).'
        },
        {
          id: 'FAQ-2',
          q: 'What happens when a support ticket is escalated?',
          a: 'Escalating a ticket highlights it across the Tickets list and Dashboard, logs a permanent system audit event, alerts administrators via in-app notifications, and prioritizes it in the critical queue.'
        },
        {
          id: 'FAQ-3',
          q: 'Can customers see internal agent notes on a ticket?',
          a: 'No. Notes marked as "Internal Note" are highlighted in amber and are strictly visible only to Agents and Administrators.'
        },
        {
          id: 'FAQ-4',
          q: 'How do I export ticket or agent analytics to CSV or PDF?',
          a: 'Open the Reports module, select any of the four report types, apply an optional date range filter, and click Export CSV or Export PDF.'
        },
        {
          id: 'FAQ-5',
          q: 'Is my data saved if I refresh the browser?',
          a: 'Yes! SupportPro uses browser localStorage to persist all tickets, customers, agents, chat messages, knowledge base articles, feedback, and theme preferences. You can reset to default demo data anytime in Settings.'
        },
        {
          id: 'FAQ-6',
          q: 'How do I test different user roles (Admin, Agent, Customer)?',
          a: 'Log out and use the one-click Demo Account buttons on the Login screen to switch instantaneously between Admin, Agent, and Customer perspectives.'
        }
      ],

      feedback: [
        { id: 'FB-501', ticketId: 'TKT-1012', customerName: 'Ethan Brooks', rating: 5, comment: 'Priya blocked the phishing domain within an hour and kept our finance team calm and informed. Outstanding!', createdAt: daysAgo(1) },
        { id: 'FB-502', ticketId: 'TKT-1011', customerName: 'Chloe Bennett', rating: 5, comment: 'RAM upgrade was super smooth and my video renders are twice as fast now.', createdAt: daysAgo(2) },
        { id: 'FB-503', ticketId: 'TKT-1010', customerName: 'Maya Lin', rating: 5, comment: 'VPN profile v4.2 solved a week-long headache in 20 minutes. Thank you Marcus!', createdAt: daysAgo(5) },
        { id: 'FB-504', ticketId: 'TKT-1009', customerName: 'John Carter', rating: 4, comment: 'Helpful documentation, would love scheduled email exports directly from the UI someday.', createdAt: daysAgo(8) },
        { id: 'FB-505', ticketId: 'TKT-1008', customerName: 'Sophia Martinez', rating: 5, comment: 'Permissions were provisioned quickly before our new hire started.', createdAt: daysAgo(14) },
        { id: 'FB-506', ticketId: 'TKT-1007', customerName: 'Ava Robinson', rating: 4, comment: 'App crash is resolved. Initial triage took a bit longer than expected, but the fix is solid.', createdAt: daysAgo(20) },
        { id: 'FB-507', ticketId: 'TKT-1006', customerName: 'Noah Williams', rating: 5, comment: 'Warehouse shipping lane was back online before the evening courier pickup.', createdAt: daysAgo(37) },
        { id: 'FB-508', ticketId: 'TKT-1005', customerName: 'Ethan Brooks', rating: 5, comment: 'Fast and thorough identity check during the MFA reset.', createdAt: daysAgo(44) },
        { id: 'FB-509', ticketId: 'TKT-1004', customerName: 'Liam O\'Connor', rating: 3, comment: 'Backup job is running again, though we waited several hours for the initial status email.', createdAt: daysAgo(67) },
        { id: 'FB-510', ticketId: 'TKT-1003', customerName: 'Maya Lin', rating: 2, comment: 'Guest Wi-Fi certificate renewal took two follow-ups before it was fully deployed across APs.', createdAt: daysAgo(97) }
      ],

      notifications: [
        { id: 'NTF-706', type: 'escalation', title: 'Ticket Escalated: TKT-1018', message: 'Production firewall blocking webhook API was escalated to Critical queue.', time: '1h ago', read: false, ticketId: 'TKT-1018' },
        { id: 'NTF-705', type: 'ticket', title: 'New Ticket Created: TKT-1017', message: 'John Carter submitted "Unable to sync corporate Exchange email on iPhone 15".', time: '3h ago', read: false, ticketId: 'TKT-1017' },
        { id: 'NTF-704', type: 'sla', title: 'SLA Breach Alert: TKT-1014', message: 'SSO login loop inside CRM web application has passed its SLA deadline.', time: '4h ago', read: false, ticketId: 'TKT-1014' },
        { id: 'NTF-703', type: 'assign', title: 'Ticket Assigned: TKT-1013', message: 'MDM enrollment ticket was assigned to David Kim.', time: '5h ago', read: true, ticketId: 'TKT-1013' },
        { id: 'NTF-702', type: 'resolved', title: 'Ticket Resolved: TKT-1012', message: 'Priya Patel resolved the phishing email incident for Summit Finance.', time: '1d ago', read: true, ticketId: 'TKT-1012' },
        { id: 'NTF-701', type: 'email', title: 'Simulated Email Sent', message: 'Satisfaction survey emailed to Ethan Brooks for TKT-1012.', time: '1d ago', read: true, ticketId: 'TKT-1012' }
      ],

      settings: {
        emailAlerts: true,
        slaWarnings: true,
        autoAssign: false,
        companyName: 'SupportPro Enterprise',
        slaTargets: {
          Critical: 4,
          High: 8,
          Medium: 24,
          Low: 48,
          Informational: 72
        }
      }
    };
  }

  let state = loadState();

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && Array.isArray(parsed.tickets) && Array.isArray(parsed.agents)) {
          return parsed;
        }
      }
    } catch (e) {
      console.warn('SupportPro: Failed to load saved state, using seed data.', e);
    }
    const seed = createSeedData();
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(seed));
    } catch (_) {}
    return seed;
  }

  function save() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
      console.warn('SupportPro: Unable to save to localStorage.', e);
    }
    if (window.App && typeof window.App.updateBadges === 'function') {
      window.App.updateBadges();
    }
  }

  function resetDemoData() {
    state = createSeedData();
    save();
    return state;
  }

  function nextId(key, prefix) {
    state.counters[key] = (state.counters[key] || 100) + 1;
    return `${prefix}-${state.counters[key]}`;
  }

  function randomColor(seedStr) {
    let hash = 0;
    const s = String(seedStr || 'SP');
    for (let i = 0; i < s.length; i++) hash = s.charCodeAt(i) + ((hash << 5) - hash);
    return AVATAR_COLORS[Math.abs(hash) % AVATAR_COLORS.length];
  }

  function addNotification({ type = 'ticket', title, message, ticketId = null }) {
    const item = {
      id: nextId('notification', 'NTF'),
      type,
      title,
      message,
      time: 'Just now',
      read: false,
      ticketId,
      createdAt: new Date().toISOString()
    };
    state.notifications.unshift(item);
    if (state.notifications.length > 40) state.notifications.length = 40;
    save();
    return item;
  }

  function getSLAStatus(ticket) {
    if (ticket.status === 'Resolved' || ticket.status === 'Closed') {
      const met = !ticket.resolvedAt || !ticket.slaDeadline || new Date(ticket.resolvedAt) <= new Date(ticket.slaDeadline);
      return { state: 'met', label: met ? 'SLA Met' : 'Resolved Late', hoursRemaining: 0, overdue: !met };
    }
    if (!ticket.slaDeadline) {
      return { state: 'ok', label: 'No SLA', hoursRemaining: 999, overdue: false };
    }
    const diffMs = new Date(ticket.slaDeadline).getTime() - Date.now();
    const diffHrs = diffMs / (3600 * 1000);
    if (diffHrs < 0) {
      const absH = Math.abs(diffHrs);
      const label = absH < 1 ? `${Math.round(absH * 60)}m overdue` : absH < 48 ? `${Math.round(absH)}h overdue` : `${Math.round(absH / 24)}d overdue`;
      return { state: 'overdue', label, hoursRemaining: diffHrs, overdue: true };
    }
    if (diffHrs <= 4) {
      const label = diffHrs < 1 ? `${Math.max(1, Math.round(diffHrs * 60))}m left` : `${diffHrs.toFixed(1)}h left`;
      return { state: 'soon', label, hoursRemaining: diffHrs, overdue: false };
    }
    const label = diffHrs < 48 ? `${Math.round(diffHrs)}h left` : `${Math.round(diffHrs / 24)}d left`;
    return { state: 'ok', label, hoursRemaining: diffHrs, overdue: false };
  }

  function computeSLADeadline(priority, fromDate = new Date()) {
    const hrs = (state.settings.slaTargets && state.settings.slaTargets[priority]) || 24;
    return new Date(fromDate.getTime() + hrs * 3600 * 1000).toISOString();
  }

  function getDashboardStats(visibleTickets = null) {
    const tickets = visibleTickets || state.tickets;
    const total = tickets.length;
    const byStatus = { New: 0, 'In Progress': 0, Waiting: 0, Resolved: 0, Closed: 0 };
    const byPriority = { Critical: 0, High: 0, Medium: 0, Low: 0, Informational: 0 };
    const byCategory = {};
    CATEGORIES.forEach(c => (byCategory[c] = 0));

    let respSum = 0, respCount = 0;
    let resSum = 0, resCount = 0;
    let overdueCount = 0;
    let escalatedCount = 0;
    let slaMetCount = 0;
    let slaTotalDone = 0;

    tickets.forEach(t => {
      if (byStatus[t.status] !== undefined) byStatus[t.status]++;
      if (byPriority[t.priority] !== undefined) byPriority[t.priority]++;
      byCategory[t.category] = (byCategory[t.category] || 0) + 1;

      if (t.firstResponseAt && t.createdAt) {
        const hrs = (new Date(t.firstResponseAt) - new Date(t.createdAt)) / 3600000;
        if (hrs >= 0) { respSum += hrs; respCount++; }
      }
      if (t.resolvedAt && t.createdAt) {
        const hrs = (new Date(t.resolvedAt) - new Date(t.createdAt)) / 3600000;
        if (hrs >= 0) { resSum += hrs; resCount++; }
      }
      const sla = getSLAStatus(t);
      if ((t.status === 'Resolved' || t.status === 'Closed')) {
        slaTotalDone++;
        if (!sla.overdue) slaMetCount++;
      } else if (sla.overdue) {
        overdueCount++;
      }
      if (t.escalated) escalatedCount++;
    });

    const fb = state.feedback;
    const avgSatisfaction = fb.length
      ? fb.reduce((sum, f) => sum + Number(f.rating || 0), 0) / fb.length
      : 0;

    const activeAgents = state.agents.filter(a => a.status === 'Online' || a.status === 'Busy').length;

    return {
      total,
      newTickets: byStatus['New'],
      inProgress: byStatus['In Progress'],
      waiting: byStatus['Waiting'],
      resolved: byStatus['Resolved'],
      closed: byStatus['Closed'],
      openCount: byStatus['New'] + byStatus['In Progress'] + byStatus['Waiting'],
      avgResponseHrs: respCount ? respSum / respCount : 0,
      avgResolutionHrs: resCount ? resSum / resCount : 0,
      avgSatisfaction,
      activeAgents,
      totalAgents: state.agents.length,
      overdueCount,
      escalatedCount,
      slaCompliance: slaTotalDone ? Math.round((slaMetCount / slaTotalDone) * 100) : 100,
      byStatus,
      byPriority,
      byCategory
    };
  }

  function getAgentStats(agentId) {
    const assigned = state.tickets.filter(t => t.assignedAgentId === agentId);
    const resolved = assigned.filter(t => t.status === 'Resolved' || t.status === 'Closed');
    let resSum = 0, resCount = 0;
    resolved.forEach(t => {
      if (t.resolvedAt && t.createdAt) {
        const hrs = (new Date(t.resolvedAt) - new Date(t.createdAt)) / 3600000;
        if (hrs >= 0) { resSum += hrs; resCount++; }
      }
    });
    const ticketIds = new Set(resolved.map(t => t.id));
    const relatedFb = state.feedback.filter(f => ticketIds.has(f.ticketId));
    const agent = state.agents.find(a => a.id === agentId);
    const rating = relatedFb.length
      ? relatedFb.reduce((s, f) => s + Number(f.rating), 0) / relatedFb.length
      : (agent ? agent.baseRating : 4.5);

    return {
      assignedCount: assigned.length,
      openCount: assigned.length - resolved.length,
      resolvedCount: resolved.length,
      avgResolutionHrs: resCount ? resSum / resCount : 0,
      rating: Number(rating.toFixed(1))
    };
  }

  function escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

  function getInitials(name) {
    return String(name || 'SP')
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map(p => p[0] ? p[0].toUpperCase() : '')
      .join('') || 'SP';
  }

  function formatDate(iso, withTime = false) {
    if (!iso) return '—';
    const d = new Date(iso);
    if (isNaN(d.getTime())) return '—';
    const opts = { month: 'short', day: 'numeric', year: 'numeric' };
    if (withTime) { opts.hour = '2-digit'; opts.minute = '2-digit'; }
    return d.toLocaleDateString('en-US', opts);
  }

  function timeAgo(iso) {
    if (!iso) return '';
    const diffSec = Math.floor((Date.now() - new Date(iso).getTime()) / 1000);
    if (diffSec < 60) return 'Just now';
    const min = Math.floor(diffSec / 60);
    if (min < 60) return `${min}m ago`;
    const hr = Math.floor(min / 60);
    if (hr < 24) return `${hr}h ago`;
    const days = Math.floor(hr / 24);
    if (days < 30) return `${days}d ago`;
    return formatDate(iso);
  }

  function formatHours(hrs) {
    if (!hrs || hrs <= 0) return '—';
    if (hrs < 1) return `${Math.round(hrs * 60)}m`;
    if (hrs < 48) return `${hrs.toFixed(1)}h`;
    return `${(hrs / 24).toFixed(1)}d`;
  }

  function getAgentName(agentId) {
    if (!agentId) return 'Unassigned';
    const a = state.agents.find(x => x.id === agentId);
    return a ? a.name : 'Unassigned';
  }

  window.DB = {
    CATEGORIES,
    PRIORITIES,
    STATUSES,
    get state() { return state; },
    save,
    resetDemoData,
    nextId,
    randomColor,
    addNotification,
    getSLAStatus,
    computeSLADeadline,
    getDashboardStats,
    getAgentStats,
    getAgentName,
    escapeHtml,
    getInitials,
    formatDate,
    timeAgo,
    formatHours,

    // CRUD Helpers — Tickets
    createTicket(data) {
      const now = new Date().toISOString();
      const ticket = {
        id: nextId('ticket', 'TKT'),
        title: data.title.trim(),
        customerName: data.customerName.trim(),
        customerEmail: data.customerEmail.trim(),
        category: data.category,
        priority: data.priority,
        description: data.description.trim(),
        assignedAgentId: data.assignedAgentId || '',
        status: data.status || 'New',
        escalated: Boolean(data.escalated),
        escalationReason: data.escalationReason || '',
        createdAt: now,
        updatedAt: now,
        firstResponseAt: null,
        slaDeadline: computeSLADeadline(data.priority),
        resolvedAt: null,
        comments: [
          {
            id: `CMT-${Date.now()}`,
            author: 'System',
            role: 'System',
            text: `Ticket created under ${data.category} (${data.priority} priority).`,
            internal: false,
            system: true,
            createdAt: now
          }
        ]
      };
      state.tickets.unshift(ticket);
      // Sync customer if new
      const exists = state.customers.some(c => c.email.toLowerCase() === ticket.customerEmail.toLowerCase());
      if (!exists && ticket.customerEmail) {
        state.customers.unshift({
          id: nextId('customer', 'CUS'),
          name: ticket.customerName,
          email: ticket.customerEmail,
          phone: '—',
          company: 'Individual',
          status: 'Active',
          registeredAt: now,
          color: randomColor(ticket.customerName)
        });
      }
      addNotification({
        type: 'ticket',
        title: `New Ticket: ${ticket.id}`,
        message: `${ticket.customerName} opened "${ticket.title}".`,
        ticketId: ticket.id
      });
      if (state.settings.emailAlerts) {
        addNotification({
          type: 'email',
          title: 'Simulated Email Alert',
          message: `Confirmation email sent to ${ticket.customerEmail} for ${ticket.id}.`,
          ticketId: ticket.id
        });
      }
      save();
      return ticket;
    },

    updateTicket(id, updates, actorName = 'System') {
      const t = state.tickets.find(x => x.id === id);
      if (!t) return null;
      const prevStatus = t.status;
      const prevAgent = t.assignedAgentId;
      const prevPriority = t.priority;

      Object.assign(t, updates, { updatedAt: new Date().toISOString() });

      if (updates.priority && updates.priority !== prevPriority && t.status !== 'Resolved' && t.status !== 'Closed') {
        t.slaDeadline = computeSLADeadline(updates.priority, new Date(t.createdAt));
      }

      if (updates.status && updates.status !== prevStatus) {
        t.comments.push({
          id: `CMT-${Date.now()}-s`,
          author: 'System',
          role: 'System',
          text: `${actorName} changed status from "${prevStatus}" to "${updates.status}".`,
          internal: false,
          system: true,
          createdAt: t.updatedAt
        });
        if (!t.firstResponseAt && updates.status !== 'New') {
          t.firstResponseAt = t.updatedAt;
        }
        if (updates.status === 'Resolved' || updates.status === 'Closed') {
          if (!t.resolvedAt) t.resolvedAt = t.updatedAt;
          addNotification({
            type: 'resolved',
            title: `Ticket ${updates.status}: ${t.id}`,
            message: `${t.title} marked as ${updates.status} by ${actorName}.`,
            ticketId: t.id
          });
        }
      }

      if (updates.assignedAgentId !== undefined && updates.assignedAgentId !== prevAgent) {
        const name = getAgentName(updates.assignedAgentId);
        t.comments.push({
          id: `CMT-${Date.now()}-a`,
          author: 'System',
          role: 'System',
          text: `${actorName} assigned ticket to ${name}.`,
          internal: false,
          system: true,
          createdAt: t.updatedAt
        });
        if (updates.assignedAgentId) {
          addNotification({
            type: 'assign',
            title: `Assigned: ${t.id}`,
            message: `"${t.title}" assigned to ${name}.`,
            ticketId: t.id
          });
        }
      }

      save();
      return t;
    },

    deleteTicket(id) {
      state.tickets = state.tickets.filter(t => t.id !== id);
      save();
    },

    // CRUD Helpers — Customers
    createCustomer(data) {
      const customer = {
        id: nextId('customer', 'CUS'),
        name: data.name.trim(),
        email: data.email.trim(),
        phone: (data.phone || '—').trim(),
        company: (data.company || 'Independent').trim(),
        status: data.status || 'Active',
        registeredAt: new Date().toISOString(),
        color: randomColor(data.name)
      };
      state.customers.unshift(customer);
      save();
      return customer;
    },
    updateCustomer(id, updates) {
      const c = state.customers.find(x => x.id === id);
      if (!c) return null;
      Object.assign(c, updates);
      save();
      return c;
    },
    deleteCustomer(id) {
      state.customers = state.customers.filter(c => c.id !== id);
      save();
    },

    // CRUD Helpers — Agents
    createAgent(data) {
      const agent = {
        id: nextId('agent', 'AGT'),
        name: data.name.trim(),
        email: data.email.trim(),
        role: data.role.trim(),
        department: (data.department || 'General Support').trim(),
        status: data.status || 'Online',
        baseRating: Number(data.baseRating || 4.8),
        color: randomColor(data.name),
        joinedAt: new Date().toISOString()
      };
      state.agents.unshift(agent);
      save();
      return agent;
    },
    updateAgent(id, updates) {
      const a = state.agents.find(x => x.id === id);
      if (!a) return null;
      Object.assign(a, updates);
      save();
      return a;
    },
    deleteAgent(id) {
      state.agents = state.agents.filter(a => a.id !== id);
      state.tickets.forEach(t => {
        if (t.assignedAgentId === id) t.assignedAgentId = '';
      });
      save();
    },

    // CRUD Helpers — Knowledge Base
    createArticle(data, authorName) {
      const art = {
        id: nextId('article', 'KB'),
        title: data.title.trim(),
        category: data.category,
        summary: data.summary.trim(),
        content: data.content.trim(),
        views: 1,
        helpful: 0,
        notHelpful: 0,
        author: authorName || 'Support Team',
        updatedAt: new Date().toISOString()
      };
      state.articles.unshift(art);
      save();
      return art;
    },
    updateArticle(id, updates) {
      const a = state.articles.find(x => x.id === id);
      if (!a) return null;
      Object.assign(a, updates, { updatedAt: new Date().toISOString() });
      save();
      return a;
    },
    deleteArticle(id) {
      state.articles = state.articles.filter(a => a.id !== id);
      save();
    },

    // CRUD Helpers — Feedback
    createFeedback(data) {
      const fb = {
        id: nextId('feedback', 'FB'),
        ticketId: data.ticketId || 'General',
        customerName: data.customerName.trim(),
        rating: Number(data.rating),
        comment: data.comment.trim(),
        createdAt: new Date().toISOString()
      };
      state.feedback.unshift(fb);
      addNotification({
        type: 'feedback',
        title: `New ${fb.rating}-Star Feedback`,
        message: `${fb.customerName} rated ${fb.ticketId} (${fb.rating}/5 stars).`,
        ticketId: fb.ticketId !== 'General' ? fb.ticketId : null
      });
      save();
      return fb;
    }
  };
})();
