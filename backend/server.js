import express from 'express';
import fetch from 'node-fetch';
import cors from 'cors';
import dotenv from 'dotenv';
import OpenAI from 'openai';
import * as cheerio from 'cheerio';


dotenv.config();
const app = express();
app.use(cors());
app.use(express.json({limit:'1mb'}));

const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

async function fetchArticleText(url){
  const res = await fetch(url, {headers:{'User-Agent':'Mozilla/5.0'}});
  if(!res.ok) throw new Error('Fetch failed: '+res.status);
  const html = await res.text();
  const $ = cheerio.load(html);
  let text='';
  if($('article').length){
    $('article').each((i,el)=> text+= $(el).text() + '\n\n');
  } else {
    $('p').each((i,el)=> text+= $(el).text() + '\n\n');
  }
  return text.replace(/\s{2,}/g,' ').trim();
}

app.post('/api/summarize', async (req,res)=>{
  try{
    const {url, text} = req.body || {};
    if(!url && !text) return res.status(400).json({error:'Provide url or text'});
    let content = text || await fetchArticleText(url);
    content = content.slice(0,20000);
    const resp = await client.responses.create({
      model: "gpt-4o-mini",
      input: `Summarize the following article in 3 short paragraphs and 3 bullet key points. Article:\n\n${content}`
    });
    let summary = resp.output_text || (resp.output && resp.output[0] && resp.output[0].content && resp.output[0].content.map(c=>c.text||'').join('')) || JSON.stringify(resp);
    res.json({summary});
  }catch(err){
    console.error(err);
    res.status(500).json({error: String(err.message||err)});
  }
});

const port = process.env.PORT || 8082;
app.listen(port, ()=>console.log('backend listening', port));
