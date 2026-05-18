const API_KEY = 'demo'; // Replace with your Alpha Vantage API key from https://www.alphavantage.co/

class StockTracker {
    constructor() {
        this.stocks = new Map();
        this.refreshInterval = 5000; // 5 seconds
        this.init();
    }

    init() {
        document.getElementById('addBtn').addEventListener('click', () => this.addStock());
        document.getElementById('stockInput').addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.addStock();
        });

        // Load demo data
        this.loadDemoData();
    }

    loadDemoData() {
        const demoStocks = [
            { symbol: 'AAPL', name: 'Apple Inc.', price: 189.45, change: 2.34, changePercent: 1.25 },
            { symbol: 'GOOGL', name: 'Alphabet Inc.', price: 140.23, change: -1.45, changePercent: -1.02 },
            { symbol: 'MSFT', name: 'Microsoft Corp.', price: 417.89, change: 5.67, changePercent: 1.38 }
        ];

        demoStocks.forEach(stock => {
            this.stocks.set(stock.symbol, {
                ...stock,
                history: this.generateMockHistory()
            });
        });

        this.render();
        this.startRealTimeUpdates();
    }

    generateMockHistory() {
        const history = [];
        const basePrice = Math.random() * 300 + 50;
        for (let i = 0; i < 50; i++) {
            history.push(basePrice + (Math.random() - 0.5) * 20);
        }
        return history;
    }

    async addStock() {
        const input = document.getElementById('stockInput');
        const symbol = input.value.trim().toUpperCase();

        if (!symbol) return;
        if (this.stocks.has(symbol)) {
            alert('Stock already added!');
            return;
        }

        try {
            // For demo, add random stock data
            // In production, replace with real API call:
            // const data = await fetch(`https://www.alphavantage.co/query?function=QUOTE_ENDPOINT&symbol=${symbol}&apikey=${API_KEY}`);
            
            const mockData = {
                symbol,
                name: `${symbol} Company`,
                price: Math.random() * 300 + 50,
                change: (Math.random() - 0.5) * 10,
                history: this.generateMockHistory()
            };

            mockData.changePercent = (mockData.change / mockData.price * 100).toFixed(2);

            this.stocks.set(symbol, mockData);
            input.value = '';
            this.render();
        } catch (error) {
            console.error('Error adding stock:', error);
            alert('Failed to add stock');
        }
    }

    removeStock(symbol) {
        this.stocks.delete(symbol);
        this.render();
    }

    startRealTimeUpdates() {
        setInterval(() => {
            this.stocks.forEach((stock) => {
                // Simulate price movement
                const change = (Math.random() - 0.5) * 2;
                stock.price += change;
                stock.change = (Math.random() - 0.5) * 10;
                stock.changePercent = (stock.change / stock.price * 100).toFixed(2);

                // Update history
                stock.history.push(stock.price);
                if (stock.history.length > 50) {
                    stock.history.shift();
                }
            });
            this.render();
        }, this.refreshInterval);
    }

    calculatePortfolioStats() {
        let totalValue = 0;
        let totalChange = 0;

        this.stocks.forEach((stock) => {
            totalValue += stock.price;
            totalChange += stock.change;
        });

        const changePercent = totalValue > 0 ? (totalChange / totalValue * 100).toFixed(2) : 0;

        return {
            value: totalValue.toFixed(2),
            change: totalChange.toFixed(2),
            changePercent
        };
    }

    createSparkline(history) {
        const min = Math.min(...history);
        const max = Math.max(...history);
        const range = max - min || 1;

        const points = history.map((price, i) => {
            const x = (i / (history.length - 1)) * 280;
            const y = 80 - ((price - min) / range) * 80;
            return `${x},${y}`;
        }).join(' ');

        const isPositive = history[history.length - 1] >= history[0];

        return `
            <svg class="mini-chart" viewBox="0 0 300 100" preserveAspectRatio="none">
                <polyline 
                    points="${points}" 
                    fill="none" 
                    stroke="${isPositive ? '#10b981' : '#ef4444'}" 
                    stroke-width="2"
                />
            </svg>
        `;
    }

    render() {
        const grid = document.getElementById('stocksGrid');
        const stats = this.calculatePortfolioStats();

        // Update portfolio stats
        document.getElementById('portfolioValue').textContent = `$${stats.value}`;
        document.getElementById('totalChange').textContent = 
            `${stats.change >= 0 ? '+' : ''}$${stats.change}`;
        document.getElementById('changePercent').textContent = 
            `${stats.changePercent >= 0 ? '+' : ''}${stats.changePercent}%`;

        // Color code portfolio stats
        const changeEl = document.getElementById('totalChange');
        const percentEl = document.getElementById('changePercent');
        
        if (stats.change >= 0) {
            changeEl.classList.add('positive');
            changeEl.classList.remove('negative');
            percentEl.classList.add('positive');
            percentEl.classList.remove('negative');
        } else {
            changeEl.classList.add('negative');
            changeEl.classList.remove('positive');
            percentEl.classList.add('negative');
            percentEl.classList.remove('positive');
        }

        // Render stock cards
        if (this.stocks.size === 0) {
            grid.innerHTML = '<div class="empty-state"><p>🔍 Add a stock symbol to get started</p></div>';
            return;
        }

        grid.innerHTML = Array.from(this.stocks.values()).map(stock => `
            <div class="stock-card">
                <div class="stock-header">
                    <div>
                        <div class="stock-symbol">${stock.symbol}</div>
                        <div class="stock-name">${stock.name}</div>
                    </div>
                    <button class="remove-btn" onclick="tracker.removeStock('${stock.symbol}')">Remove</button>
                </div>
                
                <div class="stock-price ${ stock.change >= 0 ? 'positive' : 'negative'}">
                    $${stock.price.toFixed(2)}
                </div>

                <div class="stock-info">
                    <div class="info-item">
                        <div class="info-label">Change</div>
                        <div class="info-value ${stock.change >= 0 ? 'positive' : 'negative'}">
                            ${stock.change >= 0 ? '↑' : '↓'} $${Math.abs(stock.change).toFixed(2)}
                        </div>
                    </div>
                    <div class="info-item">
                        <div class="info-label">Change %</div>
                        <div class="info-value ${stock.changePercent >= 0 ? 'positive' : 'negative'}">
                            ${stock.changePercent >= 0 ? '+' : ''}${stock.changePercent}%
                        </div>
                    </div>
                </div>

                <div class="chart-container">
                    ${this.createSparkline(stock.history)}
                </div>
            </div>
        `).join('');
    }
}

const tracker = new StockTracker();