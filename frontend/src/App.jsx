import { ArrowDownCircle, ArrowUpCircle, Lock, Trophy, Unlock } from 'lucide-react';
import { useEffect, useState } from 'react';
import './index.css';

// API base URL is now pulled from app.properties via Vite's define plugin.
const API_BASE = __APP_API_BASE__;

function App() {
  const [totalAmount, setTotalAmount] = useState(0);
  const [achievements, setAchievements] = useState([]);
  const [goodWorksList, setGoodWorksList] = useState([]);
  const [quotesList, setQuotesList] = useState([]);
  const [currentQuote, setCurrentQuote] = useState("");

  // Form states
  const [rewardDesc, setRewardDesc] = useState("");
  const [rewardCustomDesc, setRewardCustomDesc] = useState("");
  const [rewardStars, setRewardStars] = useState(0);
  const [rewardAmount, setRewardAmount] = useState("");
  
  const [deductDesc, setDeductDesc] = useState("");
  const [deductAmount, setDeductAmount] = useState("");
  const [currentTime, setCurrentTime] = useState(new Date());

  // Parent Mode
  const [isParentMode, setIsParentMode] = useState(false);
  const PARENT_PIN = __APP_PARENT_PIN__; // PIN from app.properties

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const fetchData = async () => {
    try {
      const configRes = await fetch(`${API_BASE}/config`);
      const configData = await configRes.json();
      setGoodWorksList(configData.good_works);
      setQuotesList(configData.quotes);
      
      if (configData.quotes.length > 0) {
          const randomQuote = configData.quotes[Math.floor(Math.random() * configData.quotes.length)];
          setCurrentQuote(randomQuote);
      }

      const txRes = await fetch(`${API_BASE}/transactions`);
      const txData = await txRes.json();
      setTotalAmount(txData.total_amount);
      setAchievements(txData.achievements);
    } catch (error) {
      console.error("Error fetching data:", error);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleRewardSubmit = async (e) => {
    e.preventDefault();
    const finalDesc = rewardDesc === "custom" ? rewardCustomDesc : rewardDesc;
    
    if (!finalDesc || rewardStars === 0 || !rewardAmount) {
        alert("Please fill all fields for the reward.");
        return;
    }
    
    if (parseInt(rewardAmount) % 5 !== 0) {
        alert("Amount must be a multiple of Rs. 5");
        return;
    }

    try {
      const res = await fetch(`${API_BASE}/reward`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          description: finalDesc,
          stars: rewardStars,
          amount: parseInt(rewardAmount)
        })
      });
      if (res.ok) {
          setRewardDesc("");
          setRewardCustomDesc("");
          setRewardStars(0);
          setRewardAmount("");
          fetchData();
      } else {
          const err = await res.json();
          alert(err.detail || "Failed to add reward");
      }
    } catch (error) {
      console.error("Error adding reward:", error);
    }
  };

  const handleDeductSubmit = async (e) => {
    e.preventDefault();
    if (!deductDesc || !deductAmount) {
        alert("Please fill all fields for the deduction.");
        return;
    }

    try {
      const res = await fetch(`${API_BASE}/deduct`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          description: deductDesc,
          amount: parseInt(deductAmount)
        })
      });
      if (res.ok) {
          setDeductDesc("");
          setDeductAmount("");
          fetchData();
          alert("Deduction recorded discreetly.");
      } else {
           const err = await res.json();
           alert(err.detail || "Failed to add deduction");
      }
    } catch (error) {
      console.error("Error adding deduction:", error);
    }
  };

  const toggleParentMode = () => {
    if (isParentMode) {
      setIsParentMode(false); // Lock it
    } else {
      const pin = prompt("Enter 8-digit Parent PIN to unlock action panels:");
      if (pin === PARENT_PIN) {
        setIsParentMode(true);
      } else if (pin !== null) {
        alert("Incorrect PIN!");
      }
    }
  };

  return (
    <div className="app-container">
      {/* Header */}
      <header className="header">
        <div className="header-title">
          <h1>Joe's Rewards</h1>
          <p>Great job every day!</p>
          <div style={{ fontSize: '0.9rem', marginTop: '5px', opacity: 0.9 }}>
            {currentTime.toLocaleString('en-IN', { timeZone: 'Asia/Kolkata', dateStyle: 'full', timeStyle: 'medium' })}
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
            <button 
                onClick={toggleParentMode} 
                style={{ 
                    background: 'none', border: 'none', cursor: 'pointer', 
                    color: 'white', display: 'flex', alignItems: 'center', 
                    padding: '8px', borderRadius: '50%', backgroundColor: 'rgba(255,255,255,0.2)'
                }}
                title={isParentMode ? "Lock Parent Mode" : "Unlock Parent Mode"}
            >
                {isParentMode ? <Unlock size={24} /> : <Lock size={24} />}
            </button>
            <div className="profile-pic" style={{ overflow: 'hidden', padding: 0 }}>
               <img 
                   src="/profile.jpg" 
                   alt="Joe" 
                   style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                   onError={(e) => { e.target.style.display = 'none'; e.target.parentElement.innerText = 'O'; }}
               />
            </div>
        </div>
      </header>

      {/* Main Dashboard */}
      <section className="dashboard">
        <h3>Total Amount Earned</h3>
        <div className="total-amount">
          <span className="currency">₹</span>{totalAmount}
        </div>
      </section>

      {/* Action Panels - Only visible in Parent Mode */}
      {isParentMode && (
          <section className="action-panels">
            {/* Reward Panel */}
            <div className="panel reward-panel">
              <h2><ArrowUpCircle /> Add Reward</h2>
              <form onSubmit={handleRewardSubmit}>
                <div className="form-group">
                  <label>What was the good work?</label>
                  <select 
                    value={rewardDesc} 
                    onChange={(e) => {
                      const val = e.target.value;
                      setRewardDesc(val);
                      
                      // Auto-fill stars and amount if it's a predefined good work
                      if (val && val !== "custom") {
                         const selectedWork = goodWorksList.find(w => (typeof w === 'string' ? w : w.description) === val);
                         if (selectedWork && typeof selectedWork === 'object') {
                             setRewardStars(selectedWork.stars);
                             setRewardAmount(selectedWork.amount.toString());
                         }
                      } else if (val === "custom") {
                         setRewardStars(0);
                         setRewardAmount("");
                      }
                    }}
                  >
                    <option value="">-- Select Good Work --</option>
                    {goodWorksList.map((work, idx) => {
                      const desc = typeof work === 'string' ? work : work.description;
                      return (
                        <option key={idx} value={desc}>
                          {desc}
                        </option>
                      );
                    })}
                    <option value="custom">Other (Type below)</option>
                  </select>
                </div>
                
                {rewardDesc === "custom" && (
                    <div className="form-group">
                      <input 
                        type="text" 
                        placeholder="Enter custom good work..." 
                        value={rewardCustomDesc}
                        onChange={(e) => setRewardCustomDesc(e.target.value)}
                      />
                    </div>
                )}

                <div className="form-group">
                  <label>Stars for the work:</label>
                  <div className="stars-selector">
                    {[1, 2, 3, 4, 5].map(star => (
                      <button 
                        key={star}
                        type="button"
                        className={`star-btn ${rewardStars >= star ? 'active' : ''}`}
                        onClick={() => setRewardStars(star)}
                      >
                        ★
                      </button>
                    ))}
                  </div>
                </div>

                <div className="form-group">
                  <label>Amount (Multiple of Rs. 5):</label>
                  <input 
                    type="number" 
                    min="5" 
                    step="5"
                    placeholder="e.g. 10" 
                    value={rewardAmount}
                    onChange={(e) => setRewardAmount(e.target.value)}
                  />
                </div>

                <button type="submit" className="btn-submit btn-reward">Give Reward!</button>
              </form>
            </div>

            {/* Deduct Panel */}
            <div className="panel deduct-panel">
              <h2><ArrowDownCircle /> Needs Improvement</h2>
              <form onSubmit={handleDeductSubmit}>
                <div className="form-group">
                  <label>Things to improve:</label>
                  <input 
                    type="text" 
                    placeholder="What went wrong?" 
                    value={deductDesc}
                    onChange={(e) => setDeductDesc(e.target.value)}
                  />
                </div>

                <div className="form-group">
                  <label>Amount to reduce:</label>
                  <input 
                    type="number" 
                    min="1" 
                    placeholder="e.g. 5" 
                    value={deductAmount}
                    onChange={(e) => setDeductAmount(e.target.value)}
                  />
                </div>
                <p style={{fontSize: '0.8rem', color: '#666', marginBottom: '10px'}}>
                  * This will secretly reduce the total, but won't show in achievements.
                </p>

                <button type="submit" className="btn-submit btn-deduct">Record Deduction</button>
              </form>
            </div>
          </section>
      )}

      {/* Recent Achievements */}
      <section className="achievements-section">
        <h2><Trophy size={24} color="#FFD700" style={{marginRight: '10px', verticalAlign: 'middle'}}/> Recent Achievements</h2>
        
        {achievements.length === 0 ? (
          <div className="empty-state">No achievements yet. Keep up the good work!</div>
        ) : (
          <div className="achievements-list">
            {achievements.map((ach) => (
              <div key={ach.id} className="achievement-card">
                <div className="achievement-details">
                  <h4>{ach.description}</h4>
                  <div className="achievement-stars">
                    {'★'.repeat(ach.stars)}{'☆'.repeat(5 - ach.stars)}
                  </div>
                </div>
                <div className="achievement-amount">+₹{ach.amount}</div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Footer Quote */}
      {currentQuote && (
        <div className="footer-quote">
          "{currentQuote}"
        </div>
      )}

      {/* Developer Credit */}
      <div className="developer-credit">
        Developed by: Balaji Rajan
      </div>
    </div>
  );
}

export default App;
