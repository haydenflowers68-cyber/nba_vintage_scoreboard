// Update date and time
function updateDateTime() {
    const now = new Date();
    const options = { 
        weekday: 'long', 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit'
    };
    document.getElementById('dateTime').textContent = now.toLocaleDateString('en-US', options);
}

// Fetch NBA scores from official NBA API
async function fetchScores() {
    try {
        // NBA's official scoreboard endpoint
        const response = await fetch('https://cdn.nba.com/static/json/liveData/scoreboard/todaysScoreboard_00.json');
        
        if (!response.ok) {
            throw new Error('Failed to fetch scores');
        }
        
        const data = await response.json();
        displayGames(data.scoreboard.games);
    } catch (error) {
        console.error('Error fetching scores:', error);
        displayError();
    }
}

function displayGames(games) {
    const container = document.getElementById('gamesContainer');
    
    if (!games || games.length === 0) {
        container.innerHTML = `
            <div class="no-games">
                <div class="flip-board">NO GAMES TODAY</div>
                <p class="error-message">Check back on game days!</p>
            </div>
        `;
        return;
    }
    
    container.innerHTML = games.map(game => createGameCard(game)).join('');
}

function createGameCard(game) {
    const homeTeam = game.homeTeam;
    const awayTeam = game.awayTeam;
    const status = game.gameStatusText;
    const isLive = game.gameStatus === 2; // 2 = live
    const isFinal = game.gameStatus === 3; // 3 = final
    
    // Format team records
    const awayRecord = `(${awayTeam.wins}-${awayTeam.losses})`;
    const homeRecord = `(${homeTeam.wins}-${homeTeam.losses})`;
    
    // Build quarter scores
    let quarterScoresHTML = '';
    if (game.period > 0) {
        const quarters = [];
        
        // Regular quarters
        for (let i = 1; i <= Math.min(game.period, 4); i++) {
            const awayPeriodScore = awayTeam.periods?.[i-1]?.score || 0;
            const homePeriodScore = homeTeam.periods?.[i-1]?.score || 0;
            quarters.push(`
                <div class="quarter">
                    <div class="quarter-label">Q${i}</div>
                    <div class="quarter-score">${awayPeriodScore}-${homePeriodScore}</div>
                </div>
            `);
        }
        
        // Overtime periods
        if (game.period > 4) {
            for (let i = 5; i <= game.period; i++) {
                const awayPeriodScore = awayTeam.periods?.[i-1]?.score || 0;
                const homePeriodScore = homeTeam.periods?.[i-1]?.score || 0;
                quarters.push(`
                    <div class="quarter">
                        <div class="quarter-label">OT${i-4}</div>
                        <div class="quarter-score">${awayPeriodScore}-${homePeriodScore}</div>
                    </div>
                `);
            }
        }
        
        quarterScoresHTML = `<div class="quarter-scores">${quarters.join('')}</div>`;
    }
    
    // Build leaders section (if available)
    let leadersHTML = '';
    if (isLive || isFinal) {
        const awayLeaders = game.gameLeaders?.awayLeaders;
        const homeLeaders = game.gameLeaders?.homeLeaders;
        
        if (awayLeaders && homeLeaders) {
            leadersHTML = `
                <div class="leaders">
                    <div class="leader-section">
                        <div class="leader-label">${awayTeam.teamTricode} LEADER</div>
                        <div class="leader-name">${awayLeaders.name || 'N/A'}</div>
                        <div class="leader-stats">${awayLeaders.points || 0} PTS, ${awayLeaders.rebounds || 0} REB, ${awayLeaders.assists || 0} AST</div>
                    </div>
                    <div class="leader-section">
                        <div class="leader-label">${homeTeam.teamTricode} LEADER</div>
                        <div class="leader-name">${homeLeaders.name || 'N/A'}</div>
                        <div class="leader-stats">${homeLeaders.points || 0} PTS, ${homeLeaders.rebounds || 0} REB, ${homeLeaders.assists || 0} AST</div>
                    </div>
                </div>
            `;
        }
    }
    
    return `
        <div class="game-card">
            <div class="game-status ${isLive ? 'live' : ''}">${status}</div>
            <div class="matchup">
                <div class="team">
                    <div class="team-name">${awayTeam.teamTricode}</div>
                    <div class="team-record">${awayRecord}</div>
                    <div class="flip-board">${awayTeam.score || '0'}</div>
                </div>
                <div class="vs-divider">@</div>
                <div class="team">
                    <div class="team-name">${homeTeam.teamTricode}</div>
                    <div class="team-record">${homeRecord}</div>
                    <div class="flip-board">${homeTeam.score || '0'}</div>
                </div>
            </div>
            ${quarterScoresHTML}
            ${leadersHTML}
        </div>
    `;
}

function displayError() {
    const container = document.getElementById('gamesContainer');
    container.innerHTML = `
        <div class="no-games">
            <div class="flip-board">ERROR LOADING</div>
            <p class="error-message">Unable to fetch scores. Please try again later.</p>
        </div>
    `;
}

// Initialize on page load
document.addEventListener('DOMContentLoaded', function() {
    updateDateTime();
    fetchScores();
    
    // Update time every second
    setInterval(updateDateTime, 1000);
    
    // Update scores every 30 seconds
    setInterval(fetchScores, 30000);
});