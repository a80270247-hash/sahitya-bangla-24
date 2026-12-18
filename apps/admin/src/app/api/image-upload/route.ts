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
  if(!profile?.is_active)return NextResponse.json({error:'আপলোডের অনুমতি নেই।'},{status:403});
  const form=await req.formData();
  if(form.get('purpose')==='branding'&&(user.email?.toLowerCase()!=='farukmia2709@gmail.com'||profile.role!=='super_admin'))return NextResponse.json({error:'শুধু Super Admin ব্র্যান্ডিং ছবি পরিবর্তন করতে পারবেন।'},{status:403});
  const key=process.env.IMGBB_API_KEY;
  const file=form.get('file'),url=form.get('url'),payload=new FormData();
  if(file instanceof File){
   if(file.size>8*1024*1024)return NextResponse.json({error:'ছবির সর্বোচ্চ আকার ৮ MB।'},{status:413});
   if(!['image/jpeg','image/png','image/webp'].includes(file.type))return NextResponse.json({error:'শুধু JPG, PNG অথবা WebP ছবি গ্রহণযোগ্য।'},{status:415});
   if(!key){
    const ext=file.name.split('.').pop()?.toLowerCase()||'jpg',path=user.id+'/'+Date.now()+'-'+Math.random().toString(36).slice(2)+'.'+ext;
    const {error:storageError}=await sb.storage.from('article-images').upload(path,file,{contentType:file.type,upsert:false});
    if(storageError)return NextResponse.json({error:storageError.message},{status:500});
    return NextResponse.json({url:sb.storage.from('article-images').getPublicUrl(path).data.publicUrl});
   }
   payload.set('key',key);
   payload.set('image',file);
  }else if(typeof url==='string'&&url.trim()){
   if(!key)return NextResponse.json({error:'URL থেকে হোস্ট করতে ImgBB API key প্রয়োজন; অথবা ছবি ফাইল আপলোড করুন।'},{status:503});
   payload.set('key',key);
   payload.set('image',url.trim());
  }else return NextResponse.json({error:'ছবি ফাইল অথবা URL দিন।'},{status:400});
  const response=await fetch('https://api.imgbb.com/1/upload',{method:'POST',body:payload}),data=await response.json();
  if(!response.ok||!data?.success||!data?.data?.url)return NextResponse.json({error:'ImgBB ছবি হোস্ট করতে পারেনি।'},{status:502});
  return NextResponse.json({url:data.data.url});
 }catch{return NextResponse.json({error:'ছবি আপলোডে সমস্যা হয়েছে।'},{status:500});}
}