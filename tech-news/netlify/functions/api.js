const { GoogleGenerativeAI } = require('@google/generative-ai');

exports.handler = async (event, context) => {
  const headers = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Content-Type': 'application/json'
  };

  if (event.httpMethod === 'OPTIONS') {
    return { statusCode: 200, headers, body: '' };
  }

  try {
    // 環境変数からAPI Keyを取得（セキュア！）
    const apiKey = process.env.GEMINI_API_KEY;
    
    if (!apiKey) {
      throw new Error('API Keyが設定されていません');
    }

    // Gemini APIを初期化
    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash-exp' });

    const prompt = `あなたは最新テックニュースを中学生でも分かるように説明する優しいアナリストです。

今日の最新テックニュース(AI、半導体、クラウド、EV、量子コンピュータ等)を3つ調べて、以下のJSON形式で返してください:

{
  "articles": [
    {
      "title": "日本語のニュースタイトル",
      "importance": "★★★★★",
      "originalText": "ニュースの原文（日本語）",
      "summary": "中学生でも分かる簡単な説明。専門用語には必ず説明を加える。例え話を使って分かりやすく。",
      "whyImportant": "なぜ投資家が注目すべきか。投資判断の視点で。",
      "risks": "気をつけるべきリスク。投資リスクの視点で。",
      "companies": {
        "japan": ["企業名 (証券コード)"],
        "us": ["企業名 (ティッカー)"]
      }
    }
  ]
}

重要:
- 必ず最新ニュースを検索してください
- 説明は中学生が理解できるレベルで
- 専門用語には必ず説明を付ける
- 例え話を使って分かりやすく
- JSONのみを返してください(マークダウンや説明文は不要)`;

    const result = await model.generateContent(prompt);
    const response = result.response;
    let text = response.text();

    // JSONをパース
    text = text.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
    const data = JSON.parse(text);

    return {
      statusCode: 200,
      headers,
      body: JSON.stringify(data)
    };

  } catch (error) {
    console.error('Error:', error);
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({
        error: 'エラーが発生しました',
        message: error.message
      })
    };
  }
};