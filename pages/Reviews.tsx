import React, { useState, useEffect } from 'react';
import { Card, Button, Input } from '../components/GlassUI';
import { db } from '../services/mockDb';
import { useUI } from '../contexts/UIContext';
import { Star, MessageSquare, ThumbsUp, X, Check, Send } from 'lucide-react';

export const Reviews = () => {
  const { showToast } = useUI();
  const [reviews, setReviews] = useState<any[]>([]);
  const [replyingTo, setReplyingTo] = useState<string | null>(null);
  const [replyText, setReplyText] = useState('');

  useEffect(() => {
    setReviews(db.getReviews());
  }, []);

  const handleAction = (id: string, status: string) => {
    db.updateReviewStatus(id, status);
    setReviews(db.getReviews());
  };

  const submitReply = (id: string) => {
      if(!replyText) return;
      db.updateReviewStatus(id, 'PUBLISHED', replyText);
      setReviews(db.getReviews());
      setReplyingTo(null);
      setReplyText('');
      showToast('تم إرسال الرد بنجاح', 'success');
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-black text-slate-800">تقييمات العملاء</h1>
          <p className="text-slate-500">إدارة آراء العملاء والرد عليها</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
         {reviews.map(review => (
            <Card key={review.id} className={`relative ${review.status === 'PENDING' ? 'border-2 border-amber-200 bg-amber-50/30' : ''}`}>
               <div className="flex justify-between items-start mb-4">
                  <div>
                     <h4 className="font-bold text-slate-800">{review.customer}</h4>
                     <div className="flex text-yellow-400 mt-1">
                        {[...Array(5)].map((_, i) => (
                           <Star key={i} size={14} fill={i < review.rating ? "currentColor" : "none"} className={i >= review.rating ? "text-slate-300" : ""} />
                        ))}
                     </div>
                  </div>
                  <span className={`text-[10px] px-2 py-1 rounded-full font-bold ${review.status === 'PUBLISHED' ? 'bg-green-100 text-green-700' : 'bg-amber-100 text-amber-700'}`}>
                     {review.status === 'PUBLISHED' ? 'منشور' : 'بانتظار الموافقة'}
                  </span>
               </div>
               
               <p className="text-slate-600 text-sm mb-4 leading-relaxed">"{review.comment}"</p>
               <p className="text-xs text-slate-400 mb-4">المنتج: ايفون 15 برو</p>

               {review.reply && (
                   <div className="bg-blue-50 p-3 rounded-lg mb-4 text-xs">
                       <span className="font-bold text-blue-800 block mb-1">رد المتجر:</span>
                       {review.reply}
                   </div>
               )}

               {review.status === 'PENDING' && (
                  <div className="flex gap-2 border-t border-slate-100 pt-4">
                     <Button variant="success" size="sm" className="flex-1" onClick={() => handleAction(review.id, 'PUBLISHED')}>
                        <Check size={16} /> قبول
                     </Button>
                     <Button variant="danger" size="sm" className="flex-1" onClick={() => handleAction(review.id, 'REJECTED')}>
                        <X size={16} /> رفض
                     </Button>
                  </div>
               )}
               
               {review.status === 'PUBLISHED' && !review.reply && (
                  replyingTo === review.id ? (
                      <div className="flex gap-2">
                          <Input value={replyText} onChange={e => setReplyText(e.target.value)} placeholder="اكتب ردك هنا..." className="text-sm" autoFocus />
                          <Button variant="primary" size="sm" onClick={() => submitReply(review.id)}><Send size={14}/></Button>
                      </div>
                  ) : (
                    <Button variant="glass" size="sm" className="w-full text-xs" onClick={() => setReplyingTo(review.id)}>
                        <MessageSquare size={14} /> رد على العميل
                    </Button>
                  )
               )}
            </Card>
         ))}
      </div>
    </div>
  );
};