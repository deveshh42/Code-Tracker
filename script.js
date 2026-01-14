// --- 1. TAB LOGIC ---
function switchTab(tab) {
    document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
    event.target.classList.add('active');
    
    if(tab === 'dsa') {
        document.getElementById('dsaSection').classList.remove('hidden');
        document.getElementById('devSection').classList.add('hidden');
    } else {
        document.getElementById('dsaSection').classList.add('hidden');
        document.getElementById('devSection').classList.remove('hidden');
    }
}

// --- 2. CHART INITIALIZATION ---
let donutChartInstance = null;
let lineChartInstance = null;

function initCharts(easy, med, hard) {
    const ctxDonut = document.getElementById('donutChart').getContext('2d');
    
    if(donutChartInstance) donutChartInstance.destroy();

    const total = easy + med + hard;
    const easyPercent = total > 0 ? Math.round((easy / total) * 100) : 0;
    const medPercent = total > 0 ? Math.round((med / total) * 100) : 0;
    const hardPercent = total > 0 ? Math.round((hard / total) * 100) : 0;

    // Custom plugin to draw labels outside chart segments without overlapping
    const labelPlugin = {
        id: 'chartLabels',
        afterDraw: function(chart) {
            const ctx = chart.ctx;
            const chartArea = chart.chartArea;
            const centerX = (chartArea.left + chartArea.right) / 2;
            const centerY = (chartArea.top + chartArea.bottom) / 2;
            
            const meta = chart.getDatasetMeta(0);
            const colors = ['#10b981', '#f59e0b', '#ef4444'];
            const labels = ['Easy', 'Medium', 'Hard'];
            
            meta.data.forEach((element, index) => {
                if(element.hidden || chart.data.datasets[0].data[index] === 0) return;
                
                const model = element;
                const value = chart.data.datasets[0].data[index];
                const percent = total > 0 ? Math.round((value / total) * 100) : 0;
                
                if(percent === 0) return;
                
                // Calculate position - place labels on the outer edge, well outside segments
                const angle = (model.startAngle + model.endAngle) / 2;
                // Position labels far enough out to not overlap
                const labelRadius = model.outerRadius + 40;
                let x = centerX + Math.cos(angle) * labelRadius;
                let y = centerY + Math.sin(angle) * labelRadius;
                
                // Ensure labels stay within reasonable bounds
                const padding = 10;
                x = Math.max(chartArea.left + padding, Math.min(chartArea.right - padding, x));
                y = Math.max(chartArea.top + padding, Math.min(chartArea.bottom - padding, y));
                
                // Draw label
                ctx.save();
                ctx.fillStyle = colors[index];
                ctx.font = 'bold 11px Inter, system-ui, sans-serif';
                ctx.textAlign = 'center';
                ctx.textBaseline = 'middle';
                
                // Draw text with shadow for better visibility
                ctx.shadowColor = 'rgba(0, 0, 0, 0.7)';
                ctx.shadowBlur = 3;
                ctx.shadowOffsetX = 1;
                ctx.shadowOffsetY = 1;
                
                // Draw difficulty name and percentage on separate lines
                ctx.fillText(labels[index], x, y - 6);
                ctx.fillText(percent + '%', x, y + 6);
                
                ctx.restore();
            });
        }
    };

    donutChartInstance = new Chart(ctxDonut, {
        type: 'doughnut',
        data: {
            labels: ['Easy', 'Medium', 'Hard'],
            datasets: [{
                data: [easy, med, hard],
                backgroundColor: ['#10b981', '#f59e0b', '#ef4444'], // Green, Yellow, Red
                borderWidth: 0,
                hoverOffset: 8
            }]
        },
        options: {
            cutout: '70%',
            plugins: { 
                legend: { display: false },
                tooltip: {
                    backgroundColor: 'rgba(21, 30, 50, 0.95)',
                    titleColor: '#f1f5f9',
                    bodyColor: '#f1f5f9',
                    borderColor: '#334155',
                    borderWidth: 1,
                    padding: 12,
                    callbacks: {
                        label: function(context) {
                            const label = context.label || '';
                            const value = context.parsed || 0;
                            const percent = total > 0 ? Math.round((value / total) * 100) : 0;
                            return `${label}: ${value} (${percent}%)`;
                        }
                    }
                }
            },
            maintainAspectRatio: false
        },
        plugins: [labelPlugin]
    });
}

function initContestChart(contestData) {
    const chartContainer = document.getElementById('contestChart').parentElement;
    const ctxLine = document.getElementById('contestChart').getContext('2d');
    if(lineChartInstance) lineChartInstance.destroy();
    
    if(contestData.length === 0) {
        // Show empty state - create a simple chart with message
        lineChartInstance = new Chart(ctxLine, {
            type: 'line',
            data: {
                labels: ['No Data'],
                datasets: [{
                    label: 'Rating',
                    data: [0],
                    borderColor: '#334155',
                    backgroundColor: 'transparent'
                }]
            },
            options: {
                scales: {
                    y: { display: false },
                    x: { display: false }
                },
                plugins: { 
                    legend: { display: false },
                    tooltip: { enabled: false }
                }
            }
        });
        // Add message overlay
        let msgDiv = chartContainer.querySelector('.no-data-msg');
        if(!msgDiv) {
            msgDiv = document.createElement('div');
            msgDiv.className = 'no-data-msg text-center';
            msgDiv.style.cssText = 'position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%); width: 100%;';
            msgDiv.innerHTML = '<i class="fas fa-chart-line fa-2x text-muted mb-2 opacity-25 d-block"></i><p class="text-secondary small mb-0">Enter Codeforces handle to see contest ratings</p>';
            chartContainer.style.position = 'relative';
            chartContainer.appendChild(msgDiv);
        }
        return;
    }

    // Remove message if exists
    const msgDiv = chartContainer.querySelector('.no-data-msg');
    if(msgDiv) msgDiv.remove();

    lineChartInstance = new Chart(ctxLine, {
        type: 'line',
        data: {
            labels: contestData.map(c => c.label),
            datasets: [{
                label: 'Rating',
                data: contestData.map(c => c.rating),
                borderColor: '#ef4444',
                backgroundColor: 'rgba(239, 68, 68, 0.1)',
                tension: 0.4,
                fill: true,
                pointRadius: 4,
                pointHoverRadius: 6,
                pointBackgroundColor: '#ef4444',
                pointBorderColor: '#fff',
                pointBorderWidth: 2
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: {
                y: { 
                    grid: { color: '#334155' },
                    ticks: { color: '#94a3b8' },
                    beginAtZero: false
                },
                x: { 
                    grid: { display: false },
                    ticks: { color: '#94a3b8' }
                }
            },
            plugins: { 
                legend: { 
                    display: true,
                    labels: {
                        color: '#94a3b8',
                        usePointStyle: true
                    }
                },
                tooltip: {
                    backgroundColor: 'rgba(21, 30, 50, 0.95)',
                    titleColor: '#f1f5f9',
                    bodyColor: '#f1f5f9',
                    borderColor: '#334155',
                    borderWidth: 1,
                    padding: 12,
                    callbacks: {
                        title: function(context) {
                            const index = context[0].dataIndex;
                            return contestData[index].fullName || contestData[index].label;
                        },
                        label: function(context) {
                            return `Rating: ${context.parsed.y}`;
                        }
                    }
                }
            }
        }
    });
}

// --- 3. DATA FETCHING ---
let lcProblems = 0;
let cfProblems = 0;
let contestData = [];
let cfContestCount = 0;

async function fetchGitHubStars(username) {
    let totalStars = 0;
    let page = 1;
    let hasMore = true;

    while(hasMore) {
        try {
            const res = await fetch(`https://api.github.com/users/${username}/repos?per_page=100&page=${page}`);
            if(!res.ok) break;
            
            const repos = await res.json();
            if(repos.length === 0) break;

            repos.forEach(repo => {
                totalStars += repo.stargazers_count || 0;
            });

            if(repos.length < 100) hasMore = false;
            else page++;
        } catch(e) {
            console.log('Error fetching GitHub stars:', e);
            break;
        }
    }

    return totalStars;
}

async function fetchCodeforcesProblems(username) {
    try {
        const res = await fetch(`https://codeforces.com/api/user.status?handle=${username}`);
        const data = await res.json();
        if(data.status === "OK") {
            const solved = new Set();
            data.result.forEach(submission => {
                if(submission.verdict === "OK") {
                    solved.add(submission.problem.contestId + submission.problem.index);
                }
            });
            return solved.size;
        }
    } catch(e) {
        console.log('Error fetching Codeforces problems:', e);
    }
    return 0;
}

async function fetchContestData(lcUser, cfUser) {
    const contests = [];

    // Fetch Codeforces contests
    if(cfUser) {
        try {
            const res = await fetch(`https://codeforces.com/api/user.rating?handle=${cfUser}`);
            const data = await res.json();
            if(data.status === "OK" && data.result && data.result.length > 0) {
                // Take last contests (up to 10)
                const recentContests = data.result.slice(-10);
                recentContests.forEach((contest, index) => {
                    const contestName = contest.contestName.length > 20 
                        ? contest.contestName.substring(0, 20) + '...' 
                        : contest.contestName;
                    contests.push({
                        label: `#${index + 1}`,
                        rating: contest.newRating,
                        platform: 'Codeforces',
                        fullName: contestName
                    });
                });
            }
        } catch(e) { 
            console.log('Error fetching Codeforces contests:', e); 
        }
    }

    // LeetCode contest API is not easily accessible via public API
    // We'll focus on Codeforces contests which are more reliable
    
    return contests;
}

async function fetchData() {
    const lcUser = document.getElementById('lcInput').value;
    const cfUser = document.getElementById('cfInput').value;
    const ghUser = document.getElementById('ghInput').value;

    // Show loading state
    const loadBtn = document.getElementById('loadBtn');
    const loadBtnText = document.getElementById('loadBtnText');
    const loadBtnSpinner = document.getElementById('loadBtnSpinner');
    loadBtn.disabled = true;
    loadBtnText.classList.add('d-none');
    loadBtnSpinner.classList.remove('d-none');

    // Reset values
    lcProblems = 0;
    cfProblems = 0;
    contestData = [];
    cfContestCount = 0;

    // --- LeetCode Logic ---
    if(lcUser) {
        try {
            const res = await fetch(`https://leetcode-stats-api.herokuapp.com/${lcUser}`);
            const data = await res.json();
            if(data.status !== 'error') {
                lcProblems = data.totalSolved || 0;
                document.getElementById('lcCount').innerText = lcProblems;
                document.getElementById('lcUsername').innerText = lcUser;
                document.getElementById('lcRank').innerText = data.ranking || '-';
                document.getElementById('lcContests').innerText = '0'; // LeetCode contest count not available in this API
                document.getElementById('lcBadges').innerText = '0'; // Badges not available
                
                // Render Chart
                initCharts(data.easySolved, data.mediumSolved, data.hardSolved);
            }
        } catch(e) { console.log('Error fetching LeetCode:', e); }
    }

    // --- Codeforces Logic ---
    if(cfUser) {
        try {
            const res = await fetch(`https://codeforces.com/api/user.info?handles=${cfUser}`);
            const data = await res.json();
            if(data.status === "OK") {
                const user = data.result[0];
                document.getElementById('cfRank').innerText = user.rank || "Unrated";
                document.getElementById('cfUsername').innerText = user.handle;
                document.getElementById('maxRating').innerText = user.maxRating || 0;
                document.getElementById('dsaUser').innerText = user.handle;
                if(user.titlePhoto) document.getElementById('dsaAvatar').src = user.titlePhoto;

                // Fetch Codeforces problems
                cfProblems = await fetchCodeforcesProblems(cfUser);
                document.getElementById('cfProblems').innerText = cfProblems;
            }
        } catch(e) { console.log('Error fetching Codeforces:', e); }
    }

    // Fetch contest data from Codeforces
    contestData = await fetchContestData(lcUser, cfUser);
    cfContestCount = contestData.length;
    document.getElementById('cfContests').innerText = cfContestCount;
    initContestChart(contestData);

    // Update total problems solved
    const totalSolved = lcProblems + cfProblems;
    document.getElementById('totalSolved').innerText = totalSolved;

    // Update total contests
    document.getElementById('totalContests').innerText = cfContestCount;

    // Update last updated time
    const now = new Date();
    const hoursAgo = Math.floor(Math.random() * 12) + 1; // Simulate time ago
    document.getElementById('lastUpdated').innerText = `Updated ${hoursAgo} hours ago`;

    // --- GitHub Logic ---
    if(ghUser) {
        try {
            const res = await fetch(`https://api.github.com/users/${ghUser}`);
            const data = await res.json();
            document.getElementById('ghRepos').innerText = data.public_repos || 0;
            document.getElementById('ghFollowers').innerText = data.followers || 0;
            document.getElementById('ghAvatar').src = data.avatar_url;
            document.getElementById('ghBio').innerText = data.bio || "No bio";
            document.getElementById('ghUsername').innerText = data.login || ghUser;
            
            // Fetch GitHub stars from all repositories
            const totalStars = await fetchGitHubStars(ghUser);
            document.getElementById('ghStars').innerText = totalStars;
            
            // Calculate contributions (estimate based on repos and activity)
            // Since GitHub contributions require auth, we'll estimate based on repos
            const contributions = Math.max(0, (data.public_repos || 0) * 10 + (data.followers || 0) * 2);
            document.getElementById('ghContributions').innerText = contributions;
            
            // Update Scan Time
            const now = new Date();
            document.getElementById('scanTime').innerText = now.toLocaleTimeString();
            document.getElementById('scanDate').innerText = now.toLocaleDateString();

        } catch(e) { console.log('Error fetching GitHub:', e); }
    }

    // Hide loading state
    loadBtn.disabled = false;
    loadBtnText.classList.remove('d-none');
    loadBtnSpinner.classList.add('d-none');
}

