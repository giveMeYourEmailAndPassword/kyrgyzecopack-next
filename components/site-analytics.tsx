'use client';
import { useEffect, useRef, useState } from 'react';
import { placements, type Placement } from '../lib/measurement';
import styles from './site-analytics.module.css';

const consentKey='eco.analytics.consent';
type Preference = 'on' | 'off' | 'private';
function preference(): Preference {
  if (navigator.doNotTrack==='1' || (navigator as Navigator & {globalPrivacyControl?:boolean}).globalPrivacyControl) return 'private';
  try { return localStorage.getItem(consentKey)==='no' ? 'off' : 'on'; }
  catch { return 'private'; }
}
export function trackOrderIntent() { window.dispatchEvent(new Event('eco:order-intent')); }

export function SiteAnalytics() {
  const [mode,setMode]=useState<Preference|null>(null);
  const view=useRef('');
  useEffect(()=>{
    const sync=()=>setMode(preference());
    try { localStorage.removeItem('eco.analytics.visitor'); } catch { /* Browser disallows storage. */ }
    sync(); window.addEventListener('storage',sync);
    return ()=>window.removeEventListener('storage',sync);
  },[]);
  useEffect(()=>{
    if (mode!=='on') return;
    const id=view.current ||= crypto.randomUUID();
    const query=new URLSearchParams(location.search);
    const ref=URL.canParse(document.referrer) ? new URL(document.referrer) : null;
    const base={ view:id,source:query.get('utm_source')?.slice(0,100)||'',medium:query.get('utm_medium')?.slice(0,100)||'',campaign:query.get('utm_campaign')?.slice(0,120)||'',referrer:ref && ref.host!==location.host ? ref.hostname.slice(0,253):'' };
    function send(placement?: Placement) {
      if (preference()!=='on') return;
      const body=JSON.stringify(placement?{...base,kind:'whatsapp',placement,event:crypto.randomUUID()}:{...base,kind:'view'});
      if (!navigator.sendBeacon?.('/api/metrics',new Blob([body],{type:'application/json'}))) {
        void fetch('/api/metrics',{method:'POST',body,headers:{'Content-Type':'application/json'},keepalive:true}).catch(()=>{});
      }
    }
    function clicked(e: MouseEvent) {
      if ((e.type==='click' && e.button!==0)||(e.type==='auxclick'&&e.button!==1)) return;
      const target=e.target instanceof Element ? e.target.closest<HTMLAnchorElement>('a[data-wa]') : null;
      const p=target?.dataset.wa as Placement|undefined;
      if (p && placements.includes(p)) send(p);
    }
    const order=()=>send('order');
    send();document.addEventListener('click',clicked,true);document.addEventListener('auxclick',clicked,true);window.addEventListener('eco:order-intent',order);
    return ()=>{ document.removeEventListener('click',clicked,true);document.removeEventListener('auxclick',clicked,true);window.removeEventListener('eco:order-intent',order); };
  },[mode]);
  function toggle() {
    try {
      if (mode==='on') localStorage.setItem(consentKey,'no');
      else localStorage.removeItem(consentKey);
      setMode(preference());
    } catch { setMode('private'); }
  }
  if (!mode) return null;
  return <div className={styles.privacy}>
    <small>Анонимная статистика открытий и нажатий на WhatsApp. </small>
    {mode==='private' ? <small>Отключена настройками браузера.</small> : <button type="button" onClick={toggle}>{mode==='on'?'Отключить аналитику':'Включить аналитику'}</button>}
  </div>;
}
