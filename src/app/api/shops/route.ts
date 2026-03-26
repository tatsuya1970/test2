import { NextResponse } from 'next/server';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const lat = searchParams.get('lat');
  const lng = searchParams.get('lng');
  const range = searchParams.get('range') || '3'; // デフォルトは3（1000m）
  const apiKey = process.env.HOTPEPPER_API_KEY;

  if (!apiKey) {
    return NextResponse.json({ error: 'APIキーが設定されていません。' }, { status: 500 });
  }

  if (!lat || !lng) {
    return NextResponse.json({ error: '緯度と経度は必須です。' }, { status: 400 });
  }

  try {
    const url = `http://webservice.recruit.co.jp/hotpepper/gourmet/v1/?key=${apiKey}&lat=${lat}&lng=${lng}&range=${range}&format=json&count=50`;
    const response = await fetch(url);
    const data = await response.json();
    
    if (data.results && data.results.error) {
       return NextResponse.json({ error: data.results.error[0].message }, { status: 400 });
    }
    
    return NextResponse.json(data.results);
  } catch (error) {
    return NextResponse.json({ error: 'データの取得に失敗しました。' }, { status: 500 });
  }
}
