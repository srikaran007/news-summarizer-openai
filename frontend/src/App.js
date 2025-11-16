import React, {useState} from 'react';
import axios from 'axios';
export default function App(){
  const [url,setUrl]=useState(''); const [text,setText]=useState(''); const [loading,setLoading]=useState(false);
  const [summary,setSummary]=useState(''); const [error,setError]=useState(null);
  const summarize=async()=>{
    setError(null); setSummary(''); if(!url && !text) return setError('Provide URL or text'); setLoading(true);
    try{ const r=await axios.post('http://localhost:8082/api/summarize',{url,text}); setSummary(r.data.summary||''); }catch(e){ setError(e.response?.data?.error || e.message); }finally{ setLoading(false); }
  };
  return (
    <div style={{fontFamily:'Arial',padding:30}}>
      <div style={{maxWidth:900,margin:'0 auto',background:'#fff',padding:24,borderRadius:8,boxShadow:'0 6px 20px rgba(0,0,0,0.06)'}}>
        <h1>AI-Powered News Summarizer</h1>
        <p>Paste a news URL or the article text below.</p>
        <input value={url} onChange={e=>setUrl(e.target.value)} placeholder="https://news.example/article" style={{width:'100%',padding:10,borderRadius:6,border:'1px solid #ddd'}}/>
        <textarea value={text} onChange={e=>setText(e.target.value)} rows={8} style={{width:'100%',padding:10,borderRadius:6,border:'1px solid #ddd',marginTop:10}}/>
        <div style={{marginTop:10}}><button onClick={summarize} disabled={loading} style={{padding:'10px 16px',background:'#007bff',color:'#fff',border:'none',borderRadius:6}}>{loading?'Summarizing...':'Summarize'}</button></div>
        {error && <div style={{color:'red',marginTop:10}}>{error}</div>}
        {summary && <pre style={{background:'#f4f4f4',padding:12,marginTop:12}}>{summary}</pre>}
      </div>
    </div>
  );
}
