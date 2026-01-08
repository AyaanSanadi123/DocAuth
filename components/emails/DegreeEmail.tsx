import * as React from 'react';

interface DegreeEmailProps {
  studentName: string;
  documentTitle: string;
  verifyUrl: string;
}

export const DegreeEmail: React.FC<DegreeEmailProps> = ({
  studentName,
  documentTitle,
  verifyUrl,
}) => {
  // We use QuickChart to generate the QR code image on the fly
  const qrCodeUrl = `https://quickchart.io/qr?text=${encodeURIComponent(verifyUrl)}&size=300`;

  return (
    <div style={{ fontFamily: 'Arial, sans-serif', color: '#333', padding: '20px' }}>
      <h2 style={{ color: '#2563eb' }}>DocVerify System</h2>
      
      <p>Hello <strong>{studentName}</strong>,</p>
      
      <p>
        Your document <strong>"{documentTitle}"</strong> has been successfully issued 
        and verified on the Blockchain.
      </p>

      <div style={{ margin: '30px 0', textAlign: 'center' }}>
        <p style={{ marginBottom: '10px', fontSize: '14px', color: '#666' }}>
          Scan to Verify:
        </p>
        {/* The Magic: Embedding the QR Code as an image */}
        <img 
          src={qrCodeUrl} 
          alt="Verification QR Code" 
          style={{ width: '200px', height: '200px', border: '1px solid #ddd' }} 
        />
      </div>

      <p style={{ textAlign: 'center' }}>
        <a 
          href={verifyUrl} 
          style={{
            backgroundColor: '#2563eb',
            color: '#ffffff',
            padding: '12px 24px',
            textDecoration: 'none',
            borderRadius: '5px',
            fontWeight: 'bold'
          }}
        >
          View Document
        </a>
      </p>

      <p style={{ fontSize: '12px', color: '#888', marginTop: '40px' }}>
        This document is permanently recorded on the blockchain. 
        Hash: {verifyUrl.split('/').pop()}
      </p>
    </div>
  );
};