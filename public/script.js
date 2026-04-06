document.addEventListener('DOMContentLoaded', () => {
    const logsBody = document.getElementById('logsBody');
    const totalLogsEl = document.getElementById('totalLogs');
    const uniqueIpsEl = document.getElementById('uniqueIps');
    const topIpEl = document.getElementById('topIp');
    const logCountEl = document.getElementById('logCount');
    const emptyState = document.getElementById('emptyState');
    const refreshBtn = document.getElementById('refreshBtn');
    const ipFilterInput = document.getElementById('ipFilter');
    const dateFilterInput = document.getElementById('dateFilter');

    // Initialize with current date
    const today = new Date().toISOString().split('T')[0];
    // dateFilterInput.value = today; // Optional: let it be empty by default for all logs

    const fetchStats = async () => {
        try {
            const resp = await fetch('/api/stats');
            const data = await resp.json();
            totalLogsEl.innerText = data.totalLogs || 0;
            uniqueIpsEl.innerText = data.uniqueIps || 0;
            topIpEl.innerText = data.topIp || 'N/A';
        } catch (err) {
            console.error('Stats fetch error:', err);
        }
    };

    const fetchLogs = async () => {
        const ip = ipFilterInput.value.trim();
        const date = dateFilterInput.value;
        const query = new URLSearchParams();
        if (ip) query.append('ip', ip);
        if (date) query.append('date', date);

        try {
            const resp = await fetch(`/api/logs?${query.toString()}`);
            const data = await resp.json();
            const logs = data.logs || [];
            
            logsBody.innerHTML = '';
            
            if (logs.length === 0) {
                emptyState.style.display = 'block';
                logCountEl.innerText = `Recent 0 entries`;
            } else {
                emptyState.style.display = 'none';
                logCountEl.innerText = `Recent ${logs.length} entries`;
                
                logs.forEach(log => {
                    const row = document.createElement('tr');
                    const methodClass = log.method.toLowerCase();
                    const shortAgent = (log.userAgent || 'Unknown Device').substring(0, 40) + '...';
                    
                    row.innerHTML = `
                        <td style="color:rgba(255,255,255,0.3)">#${log.id}</td>
                        <td style="font-weight: 700; color: #a29bfe;">${log.ip}</td>
                        <td><span class="method-badge ${methodClass}">${log.method}</span></td>
                        <td><code style="color: #fd79a8">${log.endpoint}</code></td>
                        <td class="agent-text" title="${log.userAgent}">${shortAgent}</td>
                        <td style="color: #6c5ce7; font-size: 0.85rem">${new Date(log.timestamp).toLocaleString()}</td>
                    `;
                    logsBody.appendChild(row);
                });
            }
            
            await fetchStats();
        } catch (err) {
            console.error('Logs fetch error:', err);
        }
    };

    // Events
    refreshBtn.addEventListener('click', () => {
        refreshBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Refreshing...';
        fetchLogs().finally(() => {
            setTimeout(() => {
              refreshBtn.innerHTML = '<i class="fa-solid fa-rotate"></i> Refresh';
            }, 500);
        });
    });

    let filterTimeout;
    const debouncedFetch = () => {
        clearTimeout(filterTimeout);
        filterTimeout = setTimeout(fetchLogs, 400);
    };

    ipFilterInput.addEventListener('input', debouncedFetch);
    dateFilterInput.addEventListener('change', fetchLogs);

    // Initial load
    fetchLogs();
    
    // Auto refresh every 30 seconds
    setInterval(fetchLogs, 30000);
});
