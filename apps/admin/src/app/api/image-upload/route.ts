import {NextRequest,NextResponse} from 'next/server';
import {createClient} from '@supabase/supabase-js';
export const runtime='nodejs';
export async function POST(req:NextRequest){
 try{
  const token=req.headers.get('authorization')?.replace(/^Bearer /,'');
  if(!token)return NextResponse.json({error:'লগইন প্রয়োজন।'},{status:401});
  const sb=createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!,process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,{global:{headers:{Authorization:'Bearer '+token}}});
  const {data:{user}}=await sb.auth.getUser();
  if(!user)return NextResponse.json({error:'সেশন বৈধ নয়।'},{status:401});
  const {data:profile}=await sb.from('profiles').select('is_active,role').eq('id',user.id).single();
  if(!profile?.is_active||!['super_admin','admin'].includes(profile.role))return NextResponse.json({error:'আপলোডের অনুমতি নেই।'},{status:403});
  const form=await req.formData();
  if(form.get('purpose')==='branding'&&(user.email?.toLowerCase()!=='farukmia2709@gmail.com'||profile.role!=='super_admin'))return NextResponse.json({error:'শুধু Super Admin ব্র্যান্ডিং ছবি পরিবর্তন করতে পারবেন।'},{status:403});
  const file=form.get('file');
  if(!(file instanceof File))return NextResponse.json({error:'ছবি ফাইল নির্বাচন করুন।'},{status:400});
  if(file.size>8*1024*1024)return NextResponse.json({error:'ছবির সর্বোচ্চ আকার ৮ MB।'},{status:413});
  if(!['image/jpeg','image/png','image/webp'].includes(file.type))return NextResponse.json({error:'শুধু JPG, PNG অথবা WebP ছবি গ্রহণযোগ্য।'},{status:415});
  const ext=file.type==='image/jpeg'?'jpg':file.type.split('/')[1];
  const path=user.id+'/'+Date.now()+'-'+Math.random().toString(36).slice(2)+'.'+ext;
  const {error:storageError}=await sb.storage.from('article-images').upload(path,file,{contentType:file.type,upsert:false});
  if(storageError)return NextResponse.json({error:storageError.message},{status:500});
  return NextResponse.json({url:sb.storage.from('article-images').getPublicUrl(path).data.publicUrl});
 }catch{return NextResponse.json({error:'মূল স্টোরেজে ছবি আপলোড করা যায়নি।'},{status:500});}
}