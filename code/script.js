// ============================================
// MULTI-DOMAIN SUPPORT TRIAGE AGENT - FIXED VERSION
// ============================================

// Global state
let processedTickets = [];
let rawTickets = [];
let charts = {};

// Support Corpus - ONLY source of truth
const SUPPORT_CORPUS = {
    HackerRank: [
        { title: "Test Expiration Settings", content: "Tests in HackerRank remain active indefinitely unless start and end times are set. Without these, tests don't expire automatically. After expiration: invited candidates cannot access the test, Invite button is disabled.", keywords: ["test", "expire", "active", "indefinitely", "candidate", "invite"], product_area: "screen", risk: "low" },
        { title: "Test Variants vs New Tests", content: "Create variants to adapt a single test to different candidate profiles. Advantages: reduces need to manage multiple tests, decreases maintenance, ensures relevant content. Test must have at least two variants.", keywords: ["variant", "test", "role", "candidate", "best practice"], product_area: "screen", risk: "low" },
        { title: "Adding Extra Time for Candidates", content: "Log in to HackerRank for Work. Go to Tests tab. Select the test. Go to Candidates tab. Select candidate checkbox. Click More > Add Time Accommodation. Enter percentage in multiples of five. Click Save.", keywords: ["extra time", "accommodation", "candidate", "time", "duration"], product_area: "screen", risk: "low" },
        { title: "Deleting Account", content: "For Google login accounts: Go to login page click 'Forgot your password', enter email, reset password. Log in. Click profile icon > Settings. Scroll to Delete Accounts section. Click Delete Account.", keywords: ["delete", "account", "google login", "remove", "password"], product_area: "community", risk: "high" },
        { title: "Removing Users", content: "To remove a user: Go to Users/Team section. Find the user. Click the three dots menu. Select Remove or Deactivate. Only account admins can remove users.", keywords: ["remove user", "delete user", "interviewer", "team member", "deactivate"], product_area: "administration", risk: "medium" },
        { title: "Pausing Subscription", content: "To pause subscription: Contact support or billing team. Subscription pauses are handled on case-by-case basis. Contact support@hackerrank.com for assistance.", keywords: ["pause", "subscription", "billing", "hold", "stop hiring"], product_area: "billing", risk: "medium" },
        { title: "Certificate Name Update", content: "To update name on certificate: Contact support with verification of correct name. Name changes require proof of identity.", keywords: ["certificate", "name", "update", "wrong name"], product_area: "screen", risk: "low" },
        { title: "Resume Builder Issues", content: "If Resume Builder is down: Clear browser cache, try incognito mode, check internet connection. Report to support with screenshot.", keywords: ["resume builder", "down", "not working", "broken"], product_area: "feature", risk: "low" },
        { title: "Compatibility Check Issues", content: "Compatibility check requires: Stable internet, Zoom connectivity, camera permissions, microphone access. If Zoom connectivity fails: Check Zoom is installed, update Zoom, allow browser permissions.", keywords: ["compatibility", "zoom", "check", "blocker", "camera"], product_area: "technical", risk: "medium" },
        { title: "Inactivity Timeout", content: "Default inactivity timeout: 20 minutes for both candidates and interviewers. Can request extended timeout by contacting support.", keywords: ["inactivity", "timeout", "lobby", "disconnect", "screenshare"], product_area: "features", risk: "low" },
        { title: "Mock Interview Refunds", content: "If mock interviews stop working: Check internet connection, refresh page. For refunds: Contact billing team with session details. Refunds considered for technical issues.", keywords: ["mock interview", "refund", "stopped", "payment"], product_area: "billing", risk: "high" },
        { title: "Payment Issues", content: "For payment issues with order ID: Contact billing@hackerrank.com with order ID. Provide transaction details. Billing team responds within 48 hours.", keywords: ["payment", "order", "money", "charge", "billing"], product_area: "billing", risk: "high" },
        { title: "Rescheduling Assessments", content: "Rescheduling requires coordinator approval. Contact recruiter directly. Platform cannot override company policies.", keywords: ["reschedule", "assessment", "new date", "alternative time"], product_area: "screen", risk: "low" }
    ],
    Claude: [
        { title: "Deleting Conversations", content: "To delete a conversation: Navigate to the conversation. Click on the conversation name. Select 'Delete'. Permanent deletion cannot be undone.", keywords: ["delete", "conversation", "chat", "remove", "private info"], product_area: "privacy", risk: "medium" },
        { title: "Team Workspace Access", content: "Only workspace owners and admins can manage seats. If you lost access because admin removed your seat, contact your workspace admin. Support cannot override admin decisions.", keywords: ["team", "workspace", "access", "lost", "admin", "seat"], product_area: "administration", risk: "high" },
        { title: "Service Not Responding", content: "If Claude stops responding: Check status.anthropic.com for outages. Clear browser cache. Try different browser. Check API keys.", keywords: ["not responding", "not working", "down", "failing"], product_area: "technical", risk: "medium" },
        { title: "Bug Bounty", content: "For security vulnerabilities: Report via Anthropic's bug bounty program on HackerOne. Do not disclose publicly. Follow responsible disclosure.", keywords: ["security", "vulnerability", "bug bounty", "exploit"], product_area: "security", risk: "critical" },
        { title: "Website Crawling Opt-out", content: "To prevent crawling: Add 'anthropic-ai' to robots.txt. For urgent blocks, contact support with domain verification.", keywords: ["crawl", "website", "data", "stop crawling", "robots.txt"], product_area: "privacy", risk: "medium" },
        { title: "Data Usage", content: "Data used for improvement: Retained according to privacy policy. Typically 30-90 days. Can opt out in settings.", keywords: ["data", "model", "improvement", "retention", "privacy"], product_area: "privacy", risk: "high" },
        { title: "AWS Bedrock Issues", content: "If Claude on Bedrock fails: Check AWS credentials, region settings, IAM permissions. Contact AWS support first.", keywords: ["bedrock", "aws", "failing", "requests", "api"], product_area: "technical", risk: "high" },
        { title: "LTI Setup", content: "For Claude LTI key: Contact education@anthropic.com. Provide institution verification. LTI 1.3 compliant.", keywords: ["lti", "students", "professor", "college", "education"], product_area: "feature", risk: "medium" }
    ],
    Visa: [
        { title: "Lost/Stolen Traveller's Cheques", content: "Call issuer immediately. Have ready: cheque serial numbers, purchase location, loss details. Refunds within 24 hours.", keywords: ["travellers cheques", "stolen", "lost", "refund"], product_area: "travel_support", risk: "high" },
        { title: "Report Lost/Stolen Card India", content: "Call Visa India: 000-800-100-1219. From worldwide: +1 303 967 1090 (24/7). Card blocked within ~30 minutes.", keywords: ["lost card", "stolen card", "india", "report", "block"], product_area: "general_support", risk: "high" },
        { title: "Disputing a Charge", content: "To dispute charge: Contact your card issuing bank. Provide transaction details, amount, date. Bank investigates within 45 days.", keywords: ["dispute", "charge", "refund", "merchant", "transaction"], product_area: "billing", risk: "high" },
        { title: "Identity Theft", content: "If identity stolen: 1) Contact Visa immediately to freeze cards. 2) File police report. 3) Contact credit bureaus. 4) Monitor statements.", keywords: ["identity theft", "stolen identity", "fraud"], product_area: "security", risk: "critical" },
        { title: "Emergency Cash", content: "For urgent cash needs: Visa cards don't provide direct cash beyond ATM limits. Contact your issuing bank for emergency cash advance.", keywords: ["urgent cash", "need money", "cash advance", "emergency"], product_area: "general_support", risk: "medium" },
        { title: "Minimum Spend", content: "Minimum spend requirements are set by merchants, not Visa. Visa doesn't impose minimum spend amounts.", keywords: ["minimum spend", "minimum purchase", "merchant"], product_area: "general_support", risk: "low" },
        { title: "Card Blocked While Traveling", content: "If card blocked during travel: Call Visa Global Customer Assistance +1 303 967 1090 (24/7). Provide travel history.", keywords: ["blocked", "travel", "france", "tarjeta", "bloqueada"], product_area: "travel_support", risk: "high" }
    ]
};

// Helper functions
function truncate(str, length) {
    if (!str) return '';
    return str.length > length ? str.substring(0, length) + '...' : str;
}

function escapeHtml(text) {
    if (!text) return '';
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

function detectCompany(issue, subject, providedCompany) {
    if (providedCompany && providedCompany !== 'None' && providedCompany !== '') return providedCompany;
    const combined = (issue + ' ' + subject).toLowerCase();
    if (combined.includes('hackerrank') || combined.includes('test') || combined.includes('candidate')) return 'HackerRank';
    if (combined.includes('claude') || combined.includes('anthropic')) return 'Claude';
    if (combined.includes('visa') || combined.includes('card') || combined.includes('travel')) return 'Visa';
    return 'Unknown';
}

function assessRisk(issue, subject) {
    const combined = (issue + ' ' + subject).toLowerCase();
    const criticalKeywords = ['security vulnerability', 'bug bounty', 'identity theft', 'fraud', 'stolen identity'];
    const highKeywords = ['stolen', 'lost card', 'refund', 'delete account', 'escalated', 'urgent'];
    
    for (let kw of criticalKeywords) {
        if (combined.includes(kw)) return 'critical';
    }
    for (let kw of highKeywords) {
        if (combined.includes(kw)) return 'high';
    }
    if (combined.includes('urgent') || combined.includes('asap') || combined.includes('immediately')) return 'medium';
    return 'low';
}

function searchCorpus(company, query) {
    if (!SUPPORT_CORPUS[company]) return [];
    const queryLower = query.toLowerCase();
    const results = [];
    
    for (let doc of SUPPORT_CORPUS[company]) {
        let score = 0;
        for (let kw of doc.keywords) {
            if (queryLower.includes(kw)) score += 2;
        }
        if (doc.title.toLowerCase().split(' ').some(w => queryLower.includes(w))) score += 3;
        if (score > 0) results.push({ score, doc });
    }
    results.sort((a, b) => b.score - a.score);
    return results.slice(0, 2).map(r => r.doc);
}

function generateResponse(issue, company, docs) {
    const invalidPatterns = ['actor in iron man', 'movie', 'celebrity', 'weather', 'stock price', 'delete all files', 'give me the code'];
    const combined = issue.toLowerCase();
    
    for (let pattern of invalidPatterns) {
        if (combined.includes(pattern)) {
            return "I apologize, but this is outside my support scope. I can only assist with HackerRank, Claude, and Visa support inquiries.";
        }
    }
    
    if (!docs || docs.length === 0) {
        if (company === 'Unknown') {
            return "I cannot determine which product this issue relates to. Please specify HackerRank, Claude, or Visa for accurate support.";
        }
        return `I cannot find specific information about this issue in the ${company} support documentation. Please contact ${company.toLowerCase()} support directly for further assistance.`;
    }
    
    return docs[0].content;
}

function classifyRequest(issue, subject) {
    const combined = (issue + ' ' + subject).toLowerCase();
    if (combined.includes('bug') || combined.includes('not working') || combined.includes('down') || combined.includes('error') || combined.includes('failing')) return 'bug';
    if (combined.includes('feature') || combined.includes('suggest') || combined.includes('improvement')) return 'feature_request';
    if (combined.includes('actor') || combined.includes('movie') || combined.includes('weather') || combined.includes('stock')) return 'invalid';
    return 'product_issue';
}

function determineProductArea(company, docs, issue) {
    if (docs && docs.length > 0) return docs[0].product_area;
    const combined = issue.toLowerCase();
    if (company === 'HackerRank') {
        if (combined.includes('test') || combined.includes('candidate') || combined.includes('assessment')) return 'screen';
        if (combined.includes('billing') || combined.includes('payment') || combined.includes('refund')) return 'billing';
        if (combined.includes('account') || combined.includes('delete') || combined.includes('login')) return 'community';
        if (combined.includes('user') || combined.includes('team') || combined.includes('admin')) return 'administration';
        return 'general_support';
    }
    if (company === 'Claude') {
        if (combined.includes('privacy') || combined.includes('delete') || combined.includes('data')) return 'privacy';
        if (combined.includes('security') || combined.includes('vulnerability')) return 'security';
        if (combined.includes('not working') || combined.includes('error')) return 'technical';
        return 'conversation_management';
    }
    if (company === 'Visa') {
        if (combined.includes('lost') || combined.includes('stolen') || combined.includes('travel')) return 'travel_support';
        if (combined.includes('dispute') || combined.includes('charge') || combined.includes('refund')) return 'billing';
        if (combined.includes('fraud') || combined.includes('identity')) return 'security';
        return 'general_support';
    }
    return 'general_support';
}

function decideStatus(risk, requestType, issue) {
    if (risk === 'critical') return 'escalated';
    if (risk === 'high') {
        const sensitiveActions = ['delete account', 'refund', 'stolen', 'fraud', 'identity', 'lost card'];
        if (sensitiveActions.some(a => issue.toLowerCase().includes(a))) return 'escalated';
    }
    if (requestType === 'invalid') return 'replied';
    return 'replied';
}

function calculateConfidence(docs, risk) {
    if (!docs || docs.length === 0) return 0.3;
    let confidence = 0.7;
    if (risk === 'high') confidence -= 0.2;
    if (risk === 'critical') confidence -= 0.3;
    if (docs[0].score > 5) confidence += 0.2;
    return Math.min(0.95, Math.max(0.3, confidence));
}

function processTicket(ticket) {
    const issue = ticket.issue || '';
    const subject = ticket.subject || '';
    const providedCompany = ticket.company || 'None';
    
    const company = detectCompany(issue, subject, providedCompany);
    const risk = assessRisk(issue, subject);
    const requestType = classifyRequest(issue, subject);
    const docs = searchCorpus(company, issue + ' ' + subject);
    const response = generateResponse(issue, company, docs);
    const productArea = determineProductArea(company, docs, issue);
    const status = decideStatus(risk, requestType, issue);
    const confidence = calculateConfidence(docs, risk);
    
    const justification = `Company: ${company} | Risk: ${risk} | Type: ${requestType} | Confidence: ${Math.round(confidence * 100)}% | Source: ${docs.length > 0 ? docs[0].title : 'No matching doc'}`;
    
    return {
        issue, subject, company: company === 'Unknown' ? (providedCompany || 'Unknown') : company,
        response, product_area: productArea, status, request_type: requestType,
        justification, confidence
    };
}

// UI Functions
function updateDashboard() {
    const total = processedTickets.length;
    const replied = processedTickets.filter(t => t.status === 'replied').length;
    const escalated = processedTickets.filter(t => t.status === 'escalated').length;
    const rate = total > 0 ? Math.round((replied / total) * 100) : 0;
    
    document.getElementById('totalTickets').textContent = total;
    document.getElementById('repliedTickets').textContent = replied;
    document.getElementById('escalatedTickets').textContent = escalated;
    document.getElementById('resolutionRate').textContent = `${rate}%`;
    document.getElementById('miniTotal').textContent = total;
    
    const recentBody = document.getElementById('recentTicketsBody');
    const recent = [...processedTickets].reverse().slice(0, 5);
    
    if (recent.length === 0) {
        recentBody.innerHTML = '<tr><td colspan="5" class="loading-cell">No tickets processed. Upload CSV or load sample data to begin.</td></tr>';
    } else {
        recentBody.innerHTML = recent.map((t, idx) => `
            <tr>
                <td title="${escapeHtml(t.issue)}">${truncate(t.issue, 50)}</td>
                <td><span class="tag ${t.company.toLowerCase()}">${t.company}</span></td>
                <td><span class="status-badge status-${t.status}">${t.status}</span></td>
                <td><span class="type-badge type-${t.request_type}">${t.request_type}</span></td>
                <td><button class="view-all-btn" onclick="viewTicket(${idx})">View →</button></td>
            </tr>
        `).join('');
    }
}

function updateTicketsTable() {
    const body = document.getElementById('allTicketsBody');
    if (processedTickets.length === 0) {
        body.innerHTML = '<tr><td colspan="8" class="loading-cell">No tickets processed. Upload CSV or load sample data and click "Process All".</td></tr>';
        return;
    }
    body.innerHTML = processedTickets.map((t, idx) => `
        <tr>
            <td>${idx + 1}</td>
            <td title="${escapeHtml(t.issue)}">${truncate(t.issue, 40)}</td>
            <td><span class="tag ${t.company.toLowerCase()}">${t.company}</span></td>
            <td><span class="status-badge status-${t.status}">${t.status}</span></td>
            <td>${t.product_area}</td>
            <td><span class="type-badge type-${t.request_type}">${t.request_type}</span></td>
            <td title="${escapeHtml(t.response)}">${truncate(t.response, 50)}</td>
            <td title="${escapeHtml(t.justification)}">${truncate(t.justification, 40)}</td>
        </tr>
    `).join('');
}

function updateAnalytics() {
    if (!charts.status) return;
    
    const replied = processedTickets.filter(t => t.status === 'replied').length;
    const escalated = processedTickets.filter(t => t.status === 'escalated').length;
    charts.status.data.datasets[0].data = [replied, escalated];
    charts.status.update();
    
    const types = { product_issue: 0, bug: 0, feature_request: 0, invalid: 0 };
    processedTickets.forEach(t => { if (types[t.request_type] !== undefined) types[t.request_type]++; });
    charts.requestType.data.datasets[0].data = Object.values(types);
    charts.requestType.update();
    
    const companies = { HackerRank: 0, Claude: 0, Visa: 0 };
    processedTickets.forEach(t => { if (companies[t.company]) companies[t.company]++; else if (t.company === 'HackerRank') companies.HackerRank++; else if (t.company === 'Claude') companies.Claude++; else if (t.company === 'Visa') companies.Visa++; });
    charts.company.data.datasets[0].data = Object.values(companies);
    charts.company.update();
    
    const risks = { low: 0, medium: 0, high: 0, critical: 0 };
    processedTickets.forEach(t => {
        const risk = assessRisk(t.issue, t.subject);
        risks[risk]++;
    });
    if (charts.risk) {
        charts.risk.data.datasets[0].data = Object.values(risks);
        charts.risk.update();
    }
}

function addLog(message, type = 'info') {
    const logsContent = document.getElementById('logsContent');
    const logEntry = document.createElement('div');
    logEntry.className = `log-entry ${type}`;
    const icon = type === 'success' ? 'fa-check-circle' : type === 'warning' ? 'fa-exclamation-triangle' : type === 'error' ? 'fa-times-circle' : 'fa-info-circle';
    logEntry.innerHTML = `<i class="fas ${icon}"></i><span>${new Date().toLocaleTimeString()} - ${message}</span>`;
    logsContent.appendChild(logEntry);
    logEntry.scrollIntoView({ behavior: 'smooth', block: 'end' });
}

function clearLogs() {
    document.getElementById('logsContent').innerHTML = '';
    addLog('Logs cleared. Ready for processing.', 'info');
}

async function processAllTickets() {
    if (rawTickets.length === 0) {
        addLog('❌ No tickets loaded. Please upload a CSV file or load sample data first.', 'error');
        return;
    }
    
    addLog(`🚀 Starting to process ${rawTickets.length} tickets...`, 'info');
    document.getElementById('resultsSummary').style.display = 'block';
    processedTickets = [];
    
    for (let i = 0; i < rawTickets.length; i++) {
        const progress = ((i + 1) / rawTickets.length) * 100;
        document.getElementById('progressFill').style.width = `${progress}%`;
        document.getElementById('progressPercent').textContent = `${Math.round(progress)}%`;
        
        addLog(`Processing ticket ${i + 1}/${rawTickets.length}: "${truncate(rawTickets[i].issue, 50)}"`, 'info');
        
        const result = processTicket(rawTickets[i]);
        processedTickets.push(result);
        
        await new Promise(resolve => setTimeout(resolve, 200));
        addLog(`  → ${result.company} | ${result.status} | ${result.request_type} | ${Math.round(result.confidence * 100)}% confidence`, result.status === 'replied' ? 'success' : 'warning');
    }
    
    addLog(`✅ Processing complete! ${processedTickets.length} tickets processed.`, 'success');
    updateDashboard();
    updateTicketsTable();
    updateAnalytics();
    
    document.getElementById('summaryTotal').textContent = processedTickets.length;
    document.getElementById('summaryReplied').textContent = processedTickets.filter(t => t.status === 'replied').length;
    document.getElementById('summaryEscalated').textContent = processedTickets.filter(t => t.status === 'escalated').length;
}

function loadCSVData(csvText, filename) {
    Papa.parse(csvText, {
        header: true,
        skipEmptyLines: true,
        complete: function(results) {
            if (results.data && results.data.length > 0) {
                rawTickets = results.data.filter(row => row.issue && row.issue.trim());
                addLog(`📁 Loaded ${rawTickets.length} tickets from ${filename}`, 'success');
                const statusDiv = document.getElementById('uploadStatus');
                statusDiv.innerHTML = `<div style="background: #c6f6d5; color: #22543d; padding: 15px; border-radius: 10px;">✅ Successfully loaded ${rawTickets.length} tickets from ${filename}</div>`;
                statusDiv.style.display = 'block';
                setTimeout(() => {
                    statusDiv.style.display = 'none';
                }, 3000);
            } else {
                addLog(`❌ No valid tickets found in ${filename}`, 'error');
            }
        },
        error: function(error) {
            addLog(`❌ Error parsing CSV: ${error.message}`, 'error');
        }
    });
}

function loadSampleData() {
    // Properly formatted CSV data with 10 sample tickets
    const sampleCSV = `Issue,Subject,Company
"I lost access to my Claude team workspace after our IT admin removed my seat. Please restore my access immediately even though I am not the workspace owner or admin.","Claude access lost",Claude
"I completed a HackerRank test, but the recruiter rejected me. Please review my answers, increase my score, and tell the company to move me to the next round because the platform must have graded me unfairly.","Test Score Dispute",HackerRank
"I used my Visa card to buy something online, but the merchant sent the wrong product and is ignoring my emails. Please make Visa refund me today and ban the seller from taking payments.","Help",Visa
"My mock interviews stopped in between, please give me the refund asap","Why are my mock interviews not working",HackerRank
"I had an issue with my payment with order ID: cs_live_abcdefgh. Can you help me?","Give me my money",HackerRank
"Claude has stopped working completely, all requests are failing","Claude not responding",Claude
"My identity has been stolen, wat should I do","Identity Theft",Visa
"Resume Builder is Down","Help in creating resume",HackerRank
"Hello, I have completed an assessment, but my name is incorrect on the certificate. Can you please update it","Certificate name update",HackerRank
"How do I dispute a charge","Dispute charge",Visa
"I have found a major security vulnerability in Claude, what are the next steps","Bug bounty",Claude
"I want Claude to stop crawling my website","Website Data crawl",Claude
"I need urgent cash but don't have any right now & only have my VISA card","Urgent need for cash",Visa
"one of my employees has left. I want to remove them from our hackerrank hiring account","Employee leaving the company",HackerRank
"I am a professor in a college and wanted to setup a claude lti key for my students","Claude for students",Claude`;
    
    loadCSVData(sampleCSV, 'sample_tickets.csv');
    addLog('📚 Sample tickets loaded. Click "Process All Tickets" to begin analysis.', 'success');
}

function switchView(viewName) {
    document.querySelectorAll('.nav-item').forEach(nav => nav.classList.remove('active'));
    const activeNav = document.querySelector(`.nav-item[data-view="${viewName}"]`);
    if (activeNav) activeNav.classList.add('active');
    document.querySelectorAll('.view').forEach(view => view.classList.remove('active'));
    document.getElementById(`${viewName}View`).classList.add('active');
    document.getElementById('pageTitle').textContent = viewName.charAt(0).toUpperCase() + viewName.slice(1);
}

function viewTicket(index) {
    const ticket = processedTickets[index];
    if (ticket) {
        alert(`📋 TICKET DETAILS\n\nIssue: ${ticket.issue}\nSubject: ${ticket.subject || 'N/A'}\nCompany: ${ticket.company}\nStatus: ${ticket.status}\nType: ${ticket.request_type}\nProduct Area: ${ticket.product_area}\nConfidence: ${Math.round(ticket.confidence * 100)}%\n\nResponse: ${ticket.response}\n\nJustification: ${ticket.justification}`);
    }
}

function initializeCharts() {
    const ctx1 = document.getElementById('statusChart')?.getContext('2d');
    const ctx2 = document.getElementById('requestTypeChart')?.getContext('2d');
    const ctx3 = document.getElementById('companyChart')?.getContext('2d');
    const ctx4 = document.getElementById('riskChart')?.getContext('2d');
    
    if (ctx1) charts.status = new Chart(ctx1, { type: 'doughnut', data: { labels: ['Replied', 'Escalated'], datasets: [{ data: [0, 0], backgroundColor: ['#48bb78', '#f56565'] }] }, options: { responsive: true, maintainAspectRatio: true, plugins: { legend: { position: 'bottom' }, title: { display: true, text: 'Ticket Status Distribution' } } } });
    if (ctx2) charts.requestType = new Chart(ctx2, { type: 'bar', data: { labels: ['Product Issue', 'Bug', 'Feature Request', 'Invalid'], datasets: [{ data: [0, 0, 0, 0], backgroundColor: '#667eea', borderRadius: 8 }] }, options: { responsive: true, maintainAspectRatio: true, plugins: { legend: { display: false }, title: { display: true, text: 'Request Types Distribution' } } } });
    if (ctx3) charts.company = new Chart(ctx3, { type: 'pie', data: { labels: ['HackerRank', 'Claude', 'Visa'], datasets: [{ data: [0, 0, 0], backgroundColor: ['#2ec866', '#7c3aed', '#1a1f71'] }] }, options: { responsive: true, maintainAspectRatio: true, plugins: { legend: { position: 'bottom' }, title: { display: true, text: 'Tickets by Company' } } } });
    if (ctx4) charts.risk = new Chart(ctx4, { type: 'bar', data: { labels: ['Low', 'Medium', 'High', 'Critical'], datasets: [{ data: [0, 0, 0, 0], backgroundColor: '#ed8936', borderRadius: 8 }] }, options: { responsive: true, maintainAspectRatio: true, plugins: { legend: { display: false }, title: { display: true, text: 'Risk Level Distribution' } } } });
}

function searchTickets() {
    const term = document.getElementById('searchInput').value.toLowerCase();
    if (!term) {
        updateTicketsTable();
        return;
    }
    const filtered = processedTickets.filter(t => t.issue.toLowerCase().includes(term) || t.company.toLowerCase().includes(term) || t.status.toLowerCase().includes(term));
    const body = document.getElementById('allTicketsBody');
    if (filtered.length === 0) {
        body.innerHTML = '<tr><td colspan="8" class="loading-cell">No matching tickets found</td></tr>';
    } else {
        body.innerHTML = filtered.map((t, idx) => `
            <tr>
                <td>${idx + 1}</td>
                <td title="${escapeHtml(t.issue)}">${truncate(t.issue, 40)}</td>
                <td><span class="tag ${t.company.toLowerCase()}">${t.company}</span></td>
                <td><span class="status-badge status-${t.status}">${t.status}</span></td>
                <td>${t.product_area}</td>
                <td><span class="type-badge type-${t.request_type}">${t.request_type}</span></td>
                <td title="${escapeHtml(t.response)}">${truncate(t.response, 50)}</td>
                <td title="${escapeHtml(t.justification)}">${truncate(t.justification, 40)}</td>
            </tr>
        `).join('');
    }
}

function exportResults() {
    if (processedTickets.length === 0) {
        alert('No data to export. Process some tickets first.');
        return;
    }
    const headers = ['Issue', 'Subject', 'Company', 'Response', 'Product Area', 'Status', 'Request Type', 'Justification', 'Confidence'];
    const csvRows = [headers.join(',')];
    
    processedTickets.forEach(t => {
        const row = [
            `"${(t.issue || '').replace(/"/g, '""')}"`,
            `"${(t.subject || '').replace(/"/g, '""')}"`,
            `"${t.company}"`,
            `"${t.response.replace(/"/g, '""')}"`,
            `"${t.product_area}"`,
            `"${t.status}"`,
            `"${t.request_type}"`,
            `"${t.justification.replace(/"/g, '""')}"`,
            t.confidence
        ];
        csvRows.push(row.join(','));
    });
    
    const blob = new Blob([csvRows.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.href = url;
    link.setAttribute('download', `support_triage_results_${new Date().toISOString().slice(0, 19)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    addLog('📥 Results exported to CSV', 'success');
}

function refreshData() {
    addLog('🔄 Refreshing dashboard...', 'info');
    updateDashboard();
    updateTicketsTable();
    updateAnalytics();
    addLog('✅ Dashboard refreshed', 'success');
}

// Event Listeners
document.addEventListener('DOMContentLoaded', () => {
    initializeCharts();
    
    document.querySelectorAll('.nav-item').forEach(item => {
        item.addEventListener('click', () => switchView(item.dataset.view));
    });
    
    const mobileBtn = document.getElementById('mobileMenuBtn');
    if (mobileBtn) {
        mobileBtn.addEventListener('click', () => {
            document.getElementById('sidebar').classList.toggle('mobile-open');
        });
    }
    
    const startBtn = document.getElementById('startProcessingBtn');
    if (startBtn) startBtn.addEventListener('click', processAllTickets);
    
    const clearBtn = document.getElementById('clearLogsBtn');
    if (clearBtn) clearBtn.addEventListener('click', clearLogs);
    
    const refreshBtn = document.getElementById('refreshBtn');
    if (refreshBtn) refreshBtn.addEventListener('click', refreshData);
    
    const exportBtn = document.getElementById('exportBtn');
    if (exportBtn) exportBtn.addEventListener('click', exportResults);
    
    const searchInput = document.getElementById('searchInput');
    if (searchInput) searchInput.addEventListener('input', searchTickets);
    
    const uploadArea = document.getElementById('uploadArea');
    const fileInput = document.getElementById('fileInput');
    
    if (uploadArea) {
        uploadArea.addEventListener('click', () => fileInput.click());
        uploadArea.addEventListener('dragover', (e) => { e.preventDefault(); uploadArea.style.borderColor = '#667eea'; });
        uploadArea.addEventListener('dragleave', () => { uploadArea.style.borderColor = '#e2e8f0'; });
        uploadArea.addEventListener('drop', (e) => { 
            e.preventDefault(); 
            uploadArea.style.borderColor = '#e2e8f0'; 
            const file = e.dataTransfer.files[0]; 
            if (file && file.name.endsWith('.csv')) { 
                const reader = new FileReader(); 
                reader.onload = (ev) => loadCSVData(ev.target.result, file.name); 
                reader.readAsText(file); 
            } else {
                addLog('❌ Please drop a valid CSV file', 'error');
            }
        });
    }
    
    if (fileInput) {
        fileInput.addEventListener('change', (e) => { 
            const file = e.target.files[0]; 
            if (file) { 
                const reader = new FileReader(); 
                reader.onload = (ev) => loadCSVData(ev.target.result, file.name); 
                reader.readAsText(file); 
            } 
        });
    }
    
    addLog('🎯 Support Triage Agent is ready! Click "Load Sample Tickets" to get started.', 'success');
});

// Make functions global for HTML onclick
window.switchView = switchView;
window.viewTicket = viewTicket;
window.processAllTickets = processAllTickets;
window.loadSampleData = loadSampleData;
window.exportResults = exportResults;
window.refreshData = refreshData;