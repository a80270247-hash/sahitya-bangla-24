'use client';
import {useEffect} from 'react';
import {supabase} from '@/lib/supabase';
export default function ArticleViewTracker({articleId}:{articleId:string}){
 useEffect(()=>{try{if(!supabase)return;const key='sb24_view_'+articleId;if(sessionStorage.getItem(key))return;sessionStorage.setItem(key,'1');let visitor=sessionStorage.getItem('sb24_visitor');if(!visitor){visitor=crypto.randomUUID();sessionStorage.setItem('sb24_visitor',visitor)}void supabase.rpc('record_article_view',{p_article_id:articleId,p_visitor_hash:visitor});}catch{}},[articleId]);
 return null;
}