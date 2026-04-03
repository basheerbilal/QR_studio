import React, { useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { doc, getDoc, updateDoc, increment, serverTimestamp } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';

export default function ScanRedirect() {
  const { id } = useParams();
  const navigate = useNavigate();

  useEffect(() => {
    const trackAndRedirect = async () => {
      if (!id) return;

      try {
        const qrRef = doc(db, 'qrcodes', id);
        const qrDoc = await getDoc(qrRef);

        if (qrDoc.exists()) {
          const data = qrDoc.data();
          
          // Increment scan count
          await updateDoc(qrRef, {
            scanCount: increment(1),
            lastScannedAt: serverTimestamp()
          });

          // Redirect based on type
          if (data.type === 'url') {
            window.location.href = data.data.url;
          } else if (data.type === 'social') {
            navigate(`/p/${id}`);
          } else {
            // For text, email, etc., we might just show a landing page or redirect to home
            navigate('/');
          }
        } else {
          navigate('/');
        }
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, `qrcodes/${id}`);
        navigate('/');
      }
    };

    trackAndRedirect();
  }, [id, navigate]);

  return (
    <div className="min-h-screen bg-[#050505] flex items-center justify-center text-white">
      <div className="flex flex-col items-center gap-4">
        <div className="w-12 h-12 border-4 border-white/20 border-t-white rounded-full animate-spin" />
        <p className="text-white/60 font-medium">Redirecting...</p>
      </div>
    </div>
  );
}
