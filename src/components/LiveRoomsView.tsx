import React, { useState } from 'react';
import {
  Flame,
  Hand,
  Headphones,
  Heart,
  Mic,
  MicOff,
  Radio,
  Send,
  Users,
  X,
} from 'lucide-react';
import { LIVE_ROOMS } from '../data/appData';
import { LiveChatMessage, LiveRoom } from '../types';

export const LiveRoomsView: React.FC = () => {
  const [activeRoom, setActiveRoom] = useState<LiveRoom | null>(null);
  const [roomMessages, setRoomMessages] = useState<Record<string, LiveChatMessage[]>>(() => {
    const initial: Record<string, LiveChatMessage[]> = {};
    LIVE_ROOMS.forEach((r) => {
      initial[r.id] = r.initialMessages;
    });
    return initial;
  });
  const [draftMessage, setDraftMessage] = useState('');
  const [handRaised, setHandRaised] = useState(false);
  const [isMicOn, setIsMicOn] = useState(false);
  const [reactionCount, setReactionCount] = useState<Record<string, number>>({});

  const sendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeRoom || !draftMessage.trim()) return;
    const msg: LiveChatMessage = {
      id: `msg-${Date.now()}`,
      sender: 'You',
      text: draftMessage.trim(),
      time: 'Now',
    };
    setRoomMessages((prev) => ({
      ...prev,
      [activeRoom.id]: [...(prev[activeRoom.id] || []), msg],
    }));
    setDraftMessage('');
  };

  const triggerReaction = (roomId: string, label: string) => {
    setReactionCount((prev) => ({ ...prev, [roomId]: (prev[roomId] || 0) + 1 }));
    const msg: LiveChatMessage = {
      id: `rx-${Date.now()}`,
      sender: 'You',
      text: `Sent ${label}`,
      time: 'Now',
    };
    setRoomMessages((prev) => ({
      ...prev,
      [roomId]: [...(prev[roomId] || []), msg],
    }));
  };

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 py-6">
      <div className="mb-6">
        <p className="text-xs font-medium text-rose-600 tracking-wide">
          Audio &amp; Storytelling Stages
        </p>
        <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight text-balance">
          Live Rooms
        </h1>
        <p className="text-sm text-slate-600 mt-1">
          Join regional Shayari mehfils, morning bhajan sangams, cricket addas, and comedy open mics.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {LIVE_ROOMS.map((room) => {
          const totalReactions = reactionCount[room.id] || 0;
          return (
            <div
              key={room.id}
              className="bg-white rounded-3xl border border-slate-200 overflow-hidden flex flex-col justify-between"
            >
              <div className={`p-6 bg-gradient-to-br ${room.coverGradient} text-white`}>
                <div className="flex items-center justify-between gap-2 text-xs font-medium mb-4">
                  <span className="inline-flex items-center gap-1.5 font-semibold text-white">
                    <Radio className="w-3.5 h-3.5 text-rose-300" />
                    <span>LIVE · {room.topic}</span>
                  </span>
                  <span className="font-mono tabular-nums text-white/90 flex items-center gap-1.5">
                    <Headphones className="w-3.5 h-3.5" />
                    <span>{room.listeners + totalReactions} listening</span>
                  </span>
                </div>

                <h2 className="text-xl font-bold leading-snug mb-2 text-balance">
                  {room.title}
                </h2>
                <p className="text-xs text-white/80">
                  Hosted by {room.hostName} · {room.hostCity} · {room.language}
                </p>
              </div>

              <div className="p-5 flex items-center justify-between gap-4">
                <div className="flex items-center -space-x-2">
                  {room.speakers.map((sp) => (
                    <div
                      key={sp.name}
                      title={`${sp.name} (${sp.role})`}
                      className="w-10 h-10 rounded-full border-2 border-white flex items-center justify-center text-white font-bold text-xs shadow-sm"
                      style={{ backgroundColor: sp.color }}
                    >
                      {sp.name[0]}
                    </div>
                  ))}
                  <span className="pl-4 text-xs text-slate-600 font-medium">
                    {room.speakers.length} on stage
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setActiveRoom(room);
                    setHandRaised(false);
                    setIsMicOn(false);
                  }}
                  className="min-h-[44px] px-5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold transition-colors cursor-pointer shrink-0"
                >
                  Join Room
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Interactive Live Room Modal */}
      {activeRoom && (
        <div
          className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-label={activeRoom.title}
        >
          <div className="w-full sm:max-w-2xl max-h-[92vh] bg-slate-950 text-white rounded-t-3xl sm:rounded-3xl overflow-hidden border border-slate-800 flex flex-col">
            {/* Room Header */}
            <div className={`p-5 bg-gradient-to-r ${activeRoom.coverGradient} flex items-start justify-between gap-4`}>
              <div>
                <div className="flex items-center gap-2 text-xs font-medium text-white/90 mb-1">
                  <Radio className="w-3.5 h-3.5" />
                  <span>LIVE · {activeRoom.language}</span>
                  <span>·</span>
                  <span className="font-mono tabular-nums flex items-center gap-1">
                    <Users className="w-3.5 h-3.5" />
                    {activeRoom.listeners + (reactionCount[activeRoom.id] || 0)}
                  </span>
                </div>
                <h3 className="text-lg sm:text-xl font-bold leading-snug">
                  {activeRoom.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setActiveRoom(null)}
                aria-label="Leave live room"
                className="w-10 h-10 rounded-full bg-black/30 hover:bg-black/50 flex items-center justify-center cursor-pointer shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Stage Speakers */}
            <div className="p-5 border-b border-slate-800">
              <p className="text-xs font-medium text-slate-400 mb-3">On Stage</p>
              <div className="grid grid-cols-4 gap-3">
                {activeRoom.speakers.map((sp) => (
                  <div key={sp.name} className="flex flex-col items-center text-center">
                    <div
                      className={`w-14 h-14 rounded-full flex items-center justify-center text-lg font-bold mb-1.5 ${
                        sp.speaking ? 'ring-2 ring-amber-400 ring-offset-2 ring-offset-slate-950' : ''
                      }`}
                      style={{ backgroundColor: sp.color }}
                    >
                      {sp.name[0]}
                    </div>
                    <p className="text-xs font-semibold truncate w-full">{sp.name}</p>
                    <p className="text-[11px] text-slate-400">{sp.role}</p>
                  </div>
                ))}
                {handRaised && (
                  <div className="flex flex-col items-center text-center">
                    <div
                      className={`w-14 h-14 rounded-full bg-emerald-600 flex items-center justify-center text-lg font-bold mb-1.5 ${
                        isMicOn ? 'ring-2 ring-emerald-400 ring-offset-2 ring-offset-slate-950' : ''
                      }`}
                    >
                      Y
                    </div>
                    <p className="text-xs font-semibold">You</p>
                    <p className="text-[11px] text-emerald-400">
                      {isMicOn ? 'Speaking' : 'On Stage'}
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* Live Chat Stream */}
            <div className="p-5 flex-1 overflow-y-auto space-y-2.5 min-h-[200px] max-h-[260px]">
              {(roomMessages[activeRoom.id] || []).map((msg) => (
                <div
                  key={msg.id}
                  className="bg-slate-900/90 border border-slate-800 rounded-xl px-3.5 py-2.5 text-sm flex items-baseline justify-between gap-2"
                >
                  <div>
                    <span className="font-semibold text-amber-400 mr-2">
                      {msg.sender}:
                    </span>
                    <span className="text-slate-200">{msg.text}</span>
                  </div>
                  <span className="text-[11px] text-slate-500 shrink-0">{msg.time}</span>
                </div>
              ))}
            </div>

            {/* Bottom Controls & Message Input */}
            <div className="p-4 border-t border-slate-800 bg-slate-900 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setHandRaised(!handRaised);
                      if (handRaised) setIsMicOn(false);
                    }}
                    className={`min-h-[42px] px-3.5 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer ${
                      handRaised
                        ? 'bg-amber-500 text-slate-950'
                        : 'bg-slate-800 hover:bg-slate-700 text-slate-200'
                    }`}
                  >
                    <Hand className="w-4 h-4" />
                    <span>{handRaised ? 'Step Down' : 'Raise Hand'}</span>
                  </button>

                  {handRaised && (
                    <button
                      type="button"
                      onClick={() => setIsMicOn(!isMicOn)}
                      className={`min-h-[42px] px-3.5 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 cursor-pointer ${
                        isMicOn
                          ? 'bg-emerald-600 text-white'
                          : 'bg-slate-800 text-slate-300'
                      }`}
                    >
                      {isMicOn ? <Mic className="w-4 h-4" /> : <MicOff className="w-4 h-4" />}
                      <span>{isMicOn ? 'Mic Live' : 'Unmute'}</span>
                    </button>
                  )}
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => triggerReaction(activeRoom.id, 'Claps')}
                    className="min-h-[42px] px-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-medium flex items-center gap-1 cursor-pointer"
                  >
                    <Flame className="w-4 h-4 text-amber-400" />
                    <span>Wah!</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => triggerReaction(activeRoom.id, 'Heart')}
                    aria-label="Send heart reaction"
                    className="min-h-[42px] min-w-[42px] rounded-xl bg-slate-800 hover:bg-slate-700 flex items-center justify-center cursor-pointer"
                  >
                    <Heart className="w-4 h-4 text-rose-500" />
                  </button>
                </div>
              </div>

              <form onSubmit={sendMessage} className="flex items-center gap-2">
                <input
                  type="text"
                  value={draftMessage}
                  onChange={(e) => setDraftMessage(e.target.value)}
                  placeholder="Say something in the room..."
                  className="flex-1 h-11 px-4 rounded-xl bg-slate-800 border border-slate-700 text-sm text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-rose-500"
                />
                <button
                  type="submit"
                  aria-label="Send message"
                  className="min-h-[44px] min-w-[44px] rounded-xl bg-rose-600 hover:bg-rose-700 text-white flex items-center justify-center cursor-pointer"
                >
                  <Send className="w-4 h-4" />
                </button>
              </form>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
