import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth/next'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session || session.user.role !== 'admin') {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    const report = await prisma.report.findUnique({
      where: { id: params.id }
    })

    if (!report) {
      return NextResponse.json(
        { error: 'Report not found' },
        { status: 404 }
      )
    }

    if (report.status !== 'completed') {
      return NextResponse.json(
        { error: 'Report is not ready for download' },
        { status: 400 }
      )
    }

    const reportContent = generateReportPDF(report)
    
    const headers = new Headers()
    headers.set('Content-Type', 'application/pdf')
    headers.set('Content-Disposition', `attachment; filename="${report.name.replace(/\s+/g, '_')}_${new Date(report.createdAt).toISOString().split('T')[0]}.pdf"`)
    headers.set('Content-Length', reportContent.length.toString())

    return new NextResponse(reportContent, {
      status: 200,
      headers
    })
  } catch (error) {
    console.error('Error downloading report:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

function generateReportPDF(report: any): Buffer {
  const reportData = report.data || {}
  const parameters = report.parameters || {}
  
  const pdfContent = `
%PDF-1.4
1 0 obj
<<
/Type /Catalog
/Pages 2 0 R
>>
endobj

2 0 obj
<<
/Type /Pages
/Kids [3 0 R]
/Count 1
>>
endobj

3 0 obj
<<
/Type /Page
/Parent 2 0 R
/MediaBox [0 0 612 792]
/Contents 4 0 R
/Resources <<
/Font <<
/F1 5 0 R
>>
>>
>>
endobj

4 0 obj
<<
/Length 200
>>
stream
BT
/F1 12 Tf
50 750 Td
(${report.name}) Tj
0 -20 Td
(Generated: ${new Date(report.createdAt).toLocaleDateString()}) Tj
0 -20 Td
(Type: ${report.type}) Tj
0 -20 Td
(Status: ${report.status}) Tj
0 -40 Td
(Report Data:) Tj
0 -20 Td
(${JSON.stringify(reportData, null, 2).substring(0, 500)}...) Tj
ET
endstream
endobj

5 0 obj
<<
/Type /Font
/Subtype /Type1
/BaseFont /Helvetica
>>
endobj

xref
0 6
0000000000 65535 f 
0000000010 00000 n 
0000000053 00000 n 
0000000125 00000 n 
0000000348 00000 n 
0000000565 00000 n 
trailer
<<
/Size 6
/Root 1 0 R
>>
startxref
625
%%EOF
`
  
  return Buffer.from(pdfContent, 'utf-8')
}