import html2canvas from 'html2canvas'
import jsPDF from 'jspdf'

export async function generatePdfFromHtml(elementId: string, filename: string = 'document.pdf') {
  const element = document.getElementById(elementId)
  if (!element) throw new Error('Element not found')

  // Temporarily make it visible/printable if it was hidden
  const originalStyle = element.style.cssText
  element.style.display = 'block'
  element.style.position = 'absolute'
  element.style.top = '-9999px'
  element.style.left = '-9999px'
  element.style.width = '800px'
  element.style.padding = '40px'
  element.style.backgroundColor = '#ffffff'
  element.style.color = '#000000'

  try {
    const canvas = await html2canvas(element, {
      scale: 2,
      useCORS: true,
      backgroundColor: '#ffffff',
      windowWidth: 800,
    })

    const imgData = canvas.toDataURL('image/png')
    
    // Calculate PDF dimensions (A4 size)
    const pdf = new jsPDF('p', 'mm', 'a4')
    const pdfWidth = pdf.internal.pageSize.getWidth()
    const pdfHeight = pdf.internal.pageSize.getHeight()
    
    // Calculate image dimensions to fit A4 width
    const imgWidth = pdfWidth
    const imgHeight = (canvas.height * pdfWidth) / canvas.width

    let heightLeft = imgHeight
    let position = 0

    // Add first page
    pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight)
    heightLeft -= pdfHeight

    // Add subsequent pages if content is long
    while (heightLeft >= 0) {
      position = heightLeft - imgHeight
      pdf.addPage()
      pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight)
      heightLeft -= pdfHeight
    }

    pdf.save(filename)
    return true
  } finally {
    // Restore original styles
    element.style.cssText = originalStyle
  }
}
