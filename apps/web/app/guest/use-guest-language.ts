'use client';

import { useEffect, useRef, useState } from 'react';
import type { GuestRequestLanguage } from '@tellboss/contracts';

export function useGuestLanguage() {
  const [language,setLanguageState]=useState<GuestRequestLanguage>('tr');
  const explicit = useRef(false);
  useEffect(()=>{
    const query=new URLSearchParams(window.location.search).get('lang');
    let saved:string|null=null;
    try { saved=localStorage.getItem('tellboss-guest-language'); } catch {}
    const value=query==='tr'||query==='en'?query:saved;
    if(value==='tr'||value==='en'){explicit.current=true;setLanguageState(value);}
  },[]);
  function setLanguage(value:GuestRequestLanguage){
    explicit.current=true;
    setLanguageState(value);
    try { localStorage.setItem('tellboss-guest-language',value); } catch {}
    const url=new URL(window.location.href);
    url.searchParams.set('lang',value);
    window.history.replaceState(window.history.state,'',url.pathname+url.search+url.hash);
  }
  return [language,setLanguage,(value: GuestRequestLanguage) => { if (!explicit.current) setLanguageState(value); }] as const;
}
