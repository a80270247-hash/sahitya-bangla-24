import {NextRequest,NextResponse} from 'next/server';
export const runtime='nodejs';
export async function POST(req:NextRequest){
 try{
 const key=process.env.IMGBB_API_KEY;if(!key)return NextResponse.json({error:'সার্ভারে ImgBB API key সেট করা হয়নি।'}, {status:503});
 const form=await req.formData(),file=form.get('file'),url=form.get('url'),payload=new FormData();payload.set('key',key);
 if(file instanceof File){if(file.size>8*1024*1024)return NextResponse.json({error:'ছবির সর্বোচ্চ আকার ৮ MB।'}, {status:413});if(!['image/jpeg','image/png','image/webp'].includes(file.type))return NextResponse.json({error:'শুধু JPG, PNG অথবা WebP ছবি গ্রহণযোগ্য।'}, {status:415});payload.set('image',file);}
 else if(typeof url==='string'&&url.trim())payload.set('image',url.trim());else return NextResponse.json({error:'ছবি ফাইল অথবা URL দিন।'}, {status:400});
 const response=await fetch('https://api.imgbb.com/1/upload',{method:'POST',body:payload}),data=await response.json();if(!response.ok||!data?.success||!data?.data?.url)return NextResponse.json({error:'ImgBB ছবি হোস্ট করতে পারেনি।'}, {status:502});return NextResponse.json({url:data.data.url});
 }catch{return NextResponse.json({error:'ছবি আপলোডে সমস্যা হয়েছে।'}, {status:500});}
}