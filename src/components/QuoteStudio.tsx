import React, { useEffect, useRef, useState } from 'react';
import {
  Camera,
  Check,
  Download,
  ImagePlus,
  Send,
  Sparkles,
  Trash2,
  Type,
  User,
} from 'lucide-react';
import { QUOTE_TEMPLATES } from '../data/appData';
import { FeedPost, LanguageOption, QuoteTemplate } from '../types';

interface QuoteStudioProps {
  onPublishPost: (post: FeedPost) => void;
  initialQuoteText?: string;
  onClearInitialQuote?: () => void;
}

type FrameShape = 'circle' | 'rounded' | 'banner';
type FontStyle = 'display' | 'editorial' | 'bold';

const SAMPLE_AVATARS = [
  { id: 'av1', label: 'Aarav', initials: 'A', bg: '#E11D48', fg: '#FFFFFF' },
  { id: 'av2', label: 'Neha', initials: 'N', bg: '#D97706', fg: '#FFFFFF' },
  { id: 'av3', label: 'Rohan', initials: 'R', bg: '#2563EB', fg: '#FFFFFF' },
  { id: 'av4', label: 'Madhuri', initials: 'M', bg: '#059669', fg: '#FFFFFF' },
];

export const QuoteStudio: React.FC<QuoteStudioProps> = ({
  onPublishPost,
  initialQuoteText,
  onClearInitialQuote,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [selectedTemplate, setSelectedTemplate] = useState<QuoteTemplate>(QUOTE_TEMPLATES[0]);
  const [quoteText, setQuoteText] = useState<string>(
    initialQuoteText || QUOTE_TEMPLATES[0].defaultQuote
  );
  const [userName, setUserName] = useState<string>('Neha Sharma');
  const [userCity, setUserCity] = useState<string>('Jaipur');
  const [language, setLanguage] = useState<Exclude<LanguageOption, 'All'>>('Hinglish');
  const [frameShape, setFrameShape] = useState<FrameShape>('circle');
  const [fontStyle, setFontStyle] = useState<FontStyle>('display');
  const [uploadedPhotoUrl, setUploadedPhotoUrl] = useState<string | null>(null);
  const [selectedAvatar, setSelectedAvatar] = useState(SAMPLE_AVATARS[1]);
  const [publishedToast, setPublishedToast] = useState(false);

  useEffect(() => {
    if (initialQuoteText) {
      setQuoteText(initialQuoteText);
      onClearInitialQuote?.();
    }
  }, [initialQuoteText, onClearInitialQuote]);

  const handleTemplateSelect = (tpl: QuoteTemplate) => {
    setSelectedTemplate(tpl);
    setQuoteText(tpl.defaultQuote);
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setUploadedPhotoUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  useEffect(() => {
    let cancelled = false;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const W = 900;
    const H = 1200;
    canvas.width = W;
    canvas.height = H;

    const drawCanvas = async () => {
      ctx.clearRect(0, 0, W, H);

      // 1. Background Layer
      if (selectedTemplate.tricolorMode) {
        // Saffron, White, Green bands with subtle diagonal wave
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, W, H);

        ctx.fillStyle = '#FF9933';
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(W, 0);
        ctx.lineTo(W, 380);
        ctx.quadraticCurveTo(W * 0.5, 450, 0, 350);
        ctx.closePath();
        ctx.fill();

        ctx.fillStyle = '#138808';
        ctx.beginPath();
        ctx.moveTo(0, 810);
        ctx.quadraticCurveTo(W * 0.5, 740, W, 830);
        ctx.lineTo(W, H);
        ctx.lineTo(0, H);
        ctx.closePath();
        ctx.fill();

        // Subtle Ashoka Chakra watermark in center-right
        ctx.save();
        ctx.translate(W / 2, 580);
        ctx.strokeStyle = 'rgba(29, 78, 216, 0.14)';
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.arc(0, 0, 120, 0, Math.PI * 2);
        ctx.stroke();
        for (let i = 0; i < 24; i++) {
          const angle = (i * Math.PI * 2) / 24;
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.lineTo(Math.cos(angle) * 116, Math.sin(angle) * 116);
          ctx.stroke();
        }
        ctx.restore();
      } else if (selectedTemplate.imageUrl) {
        const bgImg = new Image();
        bgImg.crossOrigin = 'anonymous';
        await new Promise<void>((resolve) => {
          bgImg.onload = () => resolve();
          bgImg.onerror = () => resolve();
          bgImg.src = selectedTemplate.imageUrl!;
        });
        if (cancelled) return;

        if (bgImg.complete && bgImg.naturalWidth > 0) {
          const scale = Math.max(W / bgImg.naturalWidth, H / bgImg.naturalHeight);
          const drawW = bgImg.naturalWidth * scale;
          const drawH = bgImg.naturalHeight * scale;
          ctx.drawImage(bgImg, (W - drawW) / 2, (H - drawH) / 2, drawW, drawH);
        } else {
          const grad = ctx.createLinearGradient(0, 0, W, H);
          grad.addColorStop(0, '#EA580C');
          grad.addColorStop(1, '#1E1B4B');
          ctx.fillStyle = grad;
          ctx.fillRect(0, 0, W, H);
        }

        // Measured contrast scrim
        const topScrim = ctx.createLinearGradient(0, 0, 0, 560);
        topScrim.addColorStop(0, 'rgba(15, 23, 42, 0.72)');
        topScrim.addColorStop(1, 'rgba(15, 23, 42, 0.10)');
        ctx.fillStyle = topScrim;
        ctx.fillRect(0, 0, W, 560);

        const bottomScrim = ctx.createLinearGradient(0, 620, 0, H);
        bottomScrim.addColorStop(0, 'rgba(15, 23, 42, 0.08)');
        bottomScrim.addColorStop(1, 'rgba(15, 23, 42, 0.88)');
        ctx.fillStyle = bottomScrim;
        ctx.fillRect(0, 620, W, H - 620);
      } else {
        const grad = ctx.createLinearGradient(0, 0, W, H);
        grad.addColorStop(0, '#FB923C');
        grad.addColorStop(0.5, '#E11D48');
        grad.addColorStop(1, '#1E1B4B');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, W, H);

        // Decorative warm glow
        const radial = ctx.createRadialGradient(W * 0.5, H * 0.25, 20, W * 0.5, H * 0.25, 420);
        radial.addColorStop(0, 'rgba(254, 240, 138, 0.35)');
        radial.addColorStop(1, 'rgba(254, 240, 138, 0)');
        ctx.fillStyle = radial;
        ctx.fillRect(0, 0, W, H);
      }

      // 2. Inner Editorial Frame Border
      ctx.strokeStyle = selectedTemplate.tricolorMode
        ? 'rgba(15, 23, 42, 0.16)'
        : 'rgba(255, 255, 255, 0.35)';
      ctx.lineWidth = 3;
      ctx.strokeRect(32, 32, W - 64, H - 64);

      // 3. Category Header Line
      ctx.fillStyle = selectedTemplate.tricolorMode ? '#0F172A' : '#FFFFFF';
      ctx.font = '600 24px "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(selectedTemplate.category.toUpperCase(), W / 2, 92);

      ctx.strokeStyle = selectedTemplate.accentHex;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(W / 2 - 48, 112);
      ctx.lineTo(W / 2 + 48, 112);
      ctx.stroke();

      // 4. Quote Typography with Multi-line Wrapping
      const fontFamily =
        fontStyle === 'editorial'
          ? 'Georgia, "Times New Roman", serif'
          : fontStyle === 'bold'
          ? '"Bricolage Grotesque", sans-serif'
          : '"Plus Jakarta Sans", sans-serif';
      const fontWeight = fontStyle === 'bold' ? '700' : '600';
      const fontSize = quoteText.length > 90 ? 44 : 54;
      ctx.font = `${fontWeight} ${fontSize}px ${fontFamily}`;
      ctx.fillStyle = selectedTemplate.textColor;
      ctx.textAlign = 'center';

      const maxWidth = W - 140;
      const words = quoteText.trim().split(/\s+/);
      const lines: string[] = [];
      let currentLine = '';

      for (const word of words) {
        const testLine = currentLine ? `${currentLine} ${word}` : word;
        if (ctx.measureText(testLine).width > maxWidth && currentLine) {
          lines.push(currentLine);
          currentLine = word;
        } else {
          currentLine = testLine;
        }
      }
      if (currentLine) lines.push(currentLine);

      const lineHeight = fontSize * 1.32;
      const quoteBlockStartY = frameShape === 'banner' ? 230 : 210;

      if (!selectedTemplate.tricolorMode) {
        ctx.shadowColor = 'rgba(0, 0, 0, 0.55)';
        ctx.shadowBlur = 18;
        ctx.shadowOffsetY = 4;
      }

      lines.slice(0, 6).forEach((line, idx) => {
        ctx.fillText(line, W / 2, quoteBlockStartY + idx * lineHeight);
      });
      ctx.shadowBlur = 0;
      ctx.shadowOffsetY = 0;

      // 5. User Portrait Photo Area
      const photoSize = 270;
      const photoCenterX = W / 2;
      const photoCenterY = 825;

      let userImg: HTMLImageElement | null = null;
      if (uploadedPhotoUrl) {
        userImg = new Image();
        await new Promise<void>((resolve) => {
          userImg!.onload = () => resolve();
          userImg!.onerror = () => resolve();
          userImg!.src = uploadedPhotoUrl;
        });
        if (cancelled) return;
      }

      ctx.save();
      if (frameShape === 'circle') {
        ctx.beginPath();
        ctx.arc(photoCenterX, photoCenterY, photoSize / 2, 0, Math.PI * 2);
        ctx.closePath();
        ctx.lineWidth = 10;
        ctx.strokeStyle = selectedTemplate.accentHex;
        ctx.stroke();
        ctx.clip();
      } else if (frameShape === 'rounded') {
        const x = photoCenterX - photoSize / 2;
        const y = photoCenterY - photoSize / 2;
        const r = 36;
        ctx.beginPath();
        ctx.roundRect(x, y, photoSize, photoSize, r);
        ctx.closePath();
        ctx.lineWidth = 10;
        ctx.strokeStyle = '#FFFFFF';
        ctx.stroke();
        ctx.clip();
      } else {
        const x = photoCenterX - 180;
        const y = photoCenterY - 125;
        ctx.beginPath();
        ctx.roundRect(x, y, 360, 250, 24);
        ctx.closePath();
        ctx.lineWidth = 8;
        ctx.strokeStyle = selectedTemplate.accentHex;
        ctx.stroke();
        ctx.clip();
      }

      if (userImg && userImg.complete && userImg.naturalWidth > 0) {
        const boxW = frameShape === 'banner' ? 360 : photoSize;
        const boxH = frameShape === 'banner' ? 250 : photoSize;
        const scale = Math.max(boxW / userImg.naturalWidth, boxH / userImg.naturalHeight);
        const dW = userImg.naturalWidth * scale;
        const dH = userImg.naturalHeight * scale;
        ctx.drawImage(userImg, photoCenterX - dW / 2, photoCenterY - dH / 2, dW, dH);
      } else {
        ctx.fillStyle = selectedAvatar.bg;
        ctx.fillRect(
          photoCenterX - 200,
          photoCenterY - 200,
          400,
          400
        );
        ctx.fillStyle = selectedAvatar.fg;
        ctx.font = '700 112px "Bricolage Grotesque", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(
          (userName.trim()[0] || selectedAvatar.initials).toUpperCase(),
          photoCenterX,
          photoCenterY + 6
        );
        ctx.textBaseline = 'alphabetic';
      }
      ctx.restore();

      // 6. Name Plate Footer
      const cleanName = userName.trim() || 'Your Name';
      const plateW = Math.min(W - 140, Math.max(360, ctx.measureText(cleanName).width + 120));
      const plateX = (W - plateW) / 2;
      const plateY = 1005;

      ctx.fillStyle = selectedTemplate.tricolorMode ? '#0F172A' : '#FFFFFF';
      ctx.beginPath();
      ctx.roundRect(plateX, plateY, plateW, 84, 18);
      ctx.fill();

      ctx.fillStyle = selectedTemplate.tricolorMode ? '#FFFFFF' : '#0F172A';
      ctx.font = '700 36px "Bricolage Grotesque", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(cleanName, W / 2, plateY + 54);

      // Subtle Brand Watermark Footer
      ctx.fillStyle = selectedTemplate.tricolorMode
        ? 'rgba(255, 255, 255, 0.9)'
        : 'rgba(255, 255, 255, 0.72)';
      ctx.font = '500 20px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(
        `${userCity.trim() || 'India'} · Created on Star chat culb`,
        W / 2,
        1142
      );
    };

    drawCanvas();
    return () => {
      cancelled = true;
    };
  }, [
    selectedTemplate,
    quoteText,
    userName,
    userCity,
    frameShape,
    fontStyle,
    uploadedPhotoUrl,
    selectedAvatar,
  ]);

  const handleDownloadPng = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dataUrl = canvas.toDataURL('image/png');
    const link = document.createElement('a');
    link.download = `star-chat-culb-${selectedTemplate.id}-${Date.now()}.png`;
    link.href = dataUrl;
    link.click();
  };

  const handlePublish = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dataUrl = canvas.toDataURL('image/png');

    const newPost: FeedPost = {
      id: `user-post-${Date.now()}`,
      authorName: userName.trim() || 'Guest Creator',
      authorHandle: `@${(userName.trim() || 'creator').toLowerCase().replace(/\s+/g, '_')}`,
      authorCity: userCity.trim() || 'India',
      authorColor: '#E11D48',
      language,
      category:
        selectedTemplate.category === 'Bhakti'
          ? 'Bhakti'
          : selectedTemplate.category === 'Patriotic'
          ? 'Patriotic'
          : 'Quotes',
      title: `${selectedTemplate.name} Status`,
      quoteText: quoteText.trim(),
      caption: `Made with Photo Quote Studio · ${selectedTemplate.category}`,
      customDataUrl: dataUrl,
      accentGradient: 'from-rose-600 to-amber-600',
      viewsLabel: '1 view',
      likes: 1,
      shares: 0,
      timeAgo: 'Just now',
      comments: [],
    };

    onPublishPost(newPost);
    setPublishedToast(true);
    setTimeout(() => setPublishedToast(false), 3000);
  };

  return (
    <section className="max-w-6xl mx-auto px-4 sm:px-6 py-6">
      <div className="mb-6 flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3">
        <div>
          <p className="text-xs font-medium text-rose-600 tracking-wide">
            Photo Quote Studio
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight text-balance">
            Create Quotes With Your Photo
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Pick a Good Morning, Shayari, Bhakti, or Tiranga frame, add your photo and name, then download or share.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Live Canvas Preview Column */}
        <div className="lg:col-span-5 flex flex-col items-center">
          <div className="w-full max-w-[360px] bg-white rounded-2xl border border-slate-200 p-3 shadow-sm">
            <canvas
              ref={canvasRef}
              className="w-full aspect-[3/4] rounded-xl block bg-slate-900"
              aria-label="Live quote card preview"
            />
          </div>

          <div className="w-full max-w-[360px] grid grid-cols-2 gap-3 mt-4">
            <button
              type="button"
              onClick={handleDownloadPng}
              className="min-h-[44px] px-4 py-2.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-900 font-semibold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <Download className="w-4 h-4" />
              <span>Save PNG</span>
            </button>
            <button
              type="button"
              onClick={handlePublish}
              className="min-h-[44px] px-4 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-semibold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              {publishedToast ? (
                <>
                  <Check className="w-4 h-4" />
                  <span>Posted!</span>
                </>
              ) : (
                <>
                  <Send className="w-4 h-4" />
                  <span>Post to Feed</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Customization Controls Column */}
        <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 space-y-6">
          {/* 1. Template Selector */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <label className="text-sm font-semibold text-slate-900 flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-rose-600" />
                <span>01. Choose Frame Theme</span>
              </label>
              <span className="text-xs text-slate-500">
                {selectedTemplate.category}
              </span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {QUOTE_TEMPLATES.map((tpl) => {
                const active = tpl.id === selectedTemplate.id;
                return (
                  <button
                    key={tpl.id}
                    type="button"
                    onClick={() => handleTemplateSelect(tpl)}
                    className={`min-h-[48px] text-left p-2.5 rounded-xl border transition-all cursor-pointer flex items-center gap-2.5 ${
                      active
                        ? 'border-rose-600 bg-rose-50/70 ring-1 ring-rose-600'
                        : 'border-slate-200 hover:border-slate-300 bg-white'
                    }`}
                  >
                    <span
                      className="w-8 h-8 rounded-lg shrink-0 border border-black/10"
                      style={{ background: tpl.gradientBg }}
                    />
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-slate-900 truncate">
                        {tpl.name}
                      </p>
                      <p className="text-[11px] text-slate-500 truncate">
                        {tpl.category}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 2. Upload Your Photo & Name */}
          <div className="pt-5 border-t border-slate-100">
            <label className="text-sm font-semibold text-slate-900 flex items-center gap-2 mb-3">
              <Camera className="w-4 h-4 text-rose-600" />
              <span>02. Your Photo &amp; Name</span>
            </label>

            <div className="flex flex-wrap items-center gap-3 mb-4">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handlePhotoUpload}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="min-h-[44px] px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-sm font-medium flex items-center gap-2 transition-colors cursor-pointer"
              >
                <ImagePlus className="w-4 h-4" />
                <span>{uploadedPhotoUrl ? 'Change Photo' : 'Upload Your Photo'}</span>
              </button>

              {uploadedPhotoUrl && (
                <button
                  type="button"
                  onClick={() => setUploadedPhotoUrl(null)}
                  className="min-h-[44px] px-3 py-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 text-sm flex items-center gap-1.5 cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                  <span>Remove</span>
                </button>
              )}

              {!uploadedPhotoUrl && (
                <div className="flex items-center gap-2">
                  <span className="text-xs text-slate-500">Or avatar:</span>
                  {SAMPLE_AVATARS.map((av) => (
                    <button
                      key={av.id}
                      type="button"
                      onClick={() => setSelectedAvatar(av)}
                      aria-label={`Use ${av.label} avatar`}
                      className={`w-9 h-9 rounded-full font-bold text-xs flex items-center justify-center transition-transform cursor-pointer ${
                        selectedAvatar.id === av.id
                          ? 'ring-2 ring-offset-2 ring-slate-900 scale-105'
                          : 'opacity-80 hover:opacity-100'
                      }`}
                      style={{ backgroundColor: av.bg, color: av.fg }}
                    >
                      {av.initials}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  Your Name
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={userName}
                    onChange={(e) => setUserName(e.target.value)}
                    placeholder="Add Your Name"
                    maxLength={28}
                    className="w-full h-11 pl-9 pr-3 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-rose-500"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  City
                </label>
                <input
                  type="text"
                  value={userCity}
                  onChange={(e) => setUserCity(e.target.value)}
                  placeholder="Jaipur"
                  maxLength={22}
                  className="w-full h-11 px-3 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-rose-500"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  Language
                </label>
                <select
                  value={language}
                  onChange={(e) =>
                    setLanguage(e.target.value as Exclude<LanguageOption, 'All'>)
                  }
                  className="w-full h-11 px-3 rounded-xl border border-slate-200 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-rose-500"
                >
                  <option value="Hinglish">Hinglish</option>
                  <option value="Hindi">Hindi</option>
                  <option value="Marathi">Marathi</option>
                  <option value="Tamil">Tamil</option>
                  <option value="Telugu">Telugu</option>
                  <option value="Punjabi">Punjabi</option>
                  <option value="Bengali">Bengali</option>
                </select>
              </div>
            </div>
          </div>

          {/* 3. Quote Copy & Style */}
          <div className="pt-5 border-t border-slate-100 space-y-4">
            <label className="text-sm font-semibold text-slate-900 flex items-center gap-2">
              <Type className="w-4 h-4 text-rose-600" />
              <span>03. Write Quote or Pick Preset</span>
            </label>

            <textarea
              rows={3}
              value={quoteText}
              onChange={(e) => setQuoteText(e.target.value)}
              maxLength={160}
              placeholder="Write your Good Morning wish, Shayari, or Bhakti quote..."
              className="w-full p-3 rounded-xl border border-slate-200 text-sm leading-relaxed focus:outline-none focus:ring-2 focus:ring-rose-500 resize-none"
            />

            <div className="space-y-2">
              <p className="text-xs font-medium text-slate-500">
                Suggested lines for {selectedTemplate.category}:
              </p>
              <div className="flex flex-col gap-2">
                {selectedTemplate.presetQuotes.map((pq, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setQuoteText(pq)}
                    className={`text-left px-3 py-2.5 rounded-xl border text-xs leading-relaxed transition-colors cursor-pointer ${
                      quoteText === pq
                        ? 'border-rose-300 bg-rose-50 text-rose-950 font-medium'
                        : 'border-slate-200 hover:bg-slate-50 text-slate-700'
                    }`}
                  >
                    {pq}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              <div>
                <p className="text-xs font-medium text-slate-600 mb-2">
                  Photo Frame Shape
                </p>
                <div className="grid grid-cols-3 gap-1.5 p-1 bg-slate-100 rounded-xl">
                  {(['circle', 'rounded', 'banner'] as FrameShape[]).map((shape) => (
                    <button
                      key={shape}
                      type="button"
                      onClick={() => setFrameShape(shape)}
                      className={`min-h-[38px] text-xs font-medium rounded-lg capitalize transition-colors cursor-pointer ${
                        frameShape === shape
                          ? 'bg-white text-slate-900 shadow-sm'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {shape}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <p className="text-xs font-medium text-slate-600 mb-2">
                  Typography Style
                </p>
                <div className="grid grid-cols-3 gap-1.5 p-1 bg-slate-100 rounded-xl">
                  {(['display', 'editorial', 'bold'] as FontStyle[]).map((style) => (
                    <button
                      key={style}
                      type="button"
                      onClick={() => setFontStyle(style)}
                      className={`min-h-[38px] text-xs font-medium rounded-lg capitalize transition-colors cursor-pointer ${
                        fontStyle === style
                          ? 'bg-white text-slate-900 shadow-sm'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {style}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
