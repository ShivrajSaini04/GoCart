import { jsPDF } from 'jspdf';

export const downloadOrderInvoice = ({
    order,
    user,
    subtotal,
    shipping,
    paymentMethodLabel,
    paymentStatusLabel,
    formatDate,
}) => {
    const doc = new jsPDF({ unit: 'mm', format: 'a4' });
    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();
    const margin = 18;
    const rightEdge = pageWidth - margin;
    const invoiceNumber = String(order._id);
    const money = (amount) => `INR ${Number(amount || 0).toLocaleString('en-IN')}`;

    doc.setProperties({
        title: `GoCart invoice ${invoiceNumber}`,
        subject: 'Delivered order invoice',
        author: 'GoCart',
    });
    doc.setFillColor(255, 107, 0);
    doc.rect(0, 0, pageWidth, 5, 'F');
    doc.setTextColor(255, 107, 0);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(24);
    doc.text('GoCart', margin, 22);
    doc.setTextColor(17, 17, 17);
    doc.setFontSize(18);
    doc.text('INVOICE', rightEdge, 20, { align: 'right' });
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.setTextColor(102, 112, 133);
    doc.text(`Order #${invoiceNumber}`, rightEdge, 27, { align: 'right' });
    doc.text(`Order date: ${formatDate(order.createdAt)}`, rightEdge, 32, { align: 'right' });
    doc.text('Status: DELIVERED', rightEdge, 37, { align: 'right' });

    doc.setDrawColor(230, 232, 237);
    doc.line(margin, 45, rightEdge, 45);
    doc.setTextColor(255, 107, 0);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8);
    doc.text('CUSTOMER', margin, 54);
    doc.text('DELIVERY ADDRESS', 111, 54);

    doc.setTextColor(17, 17, 17);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    const customerLines = [user?.name, user?.email].filter(Boolean);
    const addressLines = [
        order.address?.fullname,
        order.address?.street,
        [order.address?.city, order.address?.postalCode].filter(Boolean).join(', '),
        order.address?.country,
        order.address?.phoneNumber ? `Phone: ${order.address.phoneNumber}` : '',
    ].filter(Boolean);
    let customerY = 61;
    customerLines.forEach((line) => {
        const lines = doc.splitTextToSize(line, 78);
        doc.text(lines, margin, customerY);
        customerY += lines.length * 5;
    });
    let addressY = 61;
    addressLines.forEach((line) => {
        const lines = doc.splitTextToSize(line, 80);
        doc.text(lines, 111, addressY);
        addressY += lines.length * 5;
    });

    let y = Math.max(customerY, addressY) + 10;
    const drawItemsHeader = () => {
        doc.setFillColor(246, 247, 250);
        doc.rect(margin, y - 5, pageWidth - margin * 2, 10, 'F');
        doc.setTextColor(102, 112, 133);
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(8);
        doc.text('ITEM', margin + 2, y + 1);
        doc.text('QTY', 127, y + 1, { align: 'right' });
        doc.text('UNIT PRICE', 166, y + 1, { align: 'right' });
        doc.text('AMOUNT', rightEdge - 2, y + 1, { align: 'right' });
        y += 11;
        doc.setTextColor(17, 17, 17);
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(9);
    };
    drawItemsHeader();

    (order.items || []).forEach((item) => {
        const quantity = item.quantity || 1;
        const unitPrice = Number(item.price ?? item.product?.price ?? 0);
        const productName = typeof item.product === 'object' ? item.product?.name : '';
        const description = `${productName || 'GoCart product'}${item.size && item.size !== 'default' ? ` (Size: UK ${item.size})` : ''}`;
        const descriptionLines = doc.splitTextToSize(description, 88);
        const rowHeight = Math.max(10, descriptionLines.length * 5 + 3);

        if (y + rowHeight > pageHeight - 36) {
            doc.addPage();
            y = 22;
            drawItemsHeader();
        }

        doc.text(descriptionLines, margin + 2, y);
        doc.text(String(quantity), 127, y, { align: 'right' });
        doc.text(money(unitPrice), 166, y, { align: 'right' });
        doc.text(money(unitPrice * quantity), rightEdge - 2, y, { align: 'right' });
        y += rowHeight;
        doc.setDrawColor(240, 242, 246);
        doc.line(margin, y - 2, rightEdge, y - 2);
    });

    if (y + 43 > pageHeight - 18) {
        doc.addPage();
        y = 24;
    } else {
        y += 5;
    }

    const summaryX = 128;
    const addSummaryRow = (label, amount, bold = false) => {
        doc.setFont('helvetica', bold ? 'bold' : 'normal');
        doc.setFontSize(bold ? 12 : 9);
        doc.setTextColor(17, 17, 17);
        doc.text(label, summaryX, y);
        doc.text(money(amount), rightEdge, y, { align: 'right' });
        y += bold ? 9 : 6;
    };
    addSummaryRow('Subtotal', subtotal);
    addSummaryRow('Delivery', shipping);
    doc.setDrawColor(230, 232, 237);
    doc.line(summaryX, y - 2, rightEdge, y - 2);
    y += 3;
    addSummaryRow('Total', order.totalAmount, true);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(102, 112, 133);
    doc.text(`Payment method: ${paymentMethodLabel}`, margin, pageHeight - 22);
    doc.text(`Payment status: ${paymentStatusLabel}`, margin, pageHeight - 17);
    doc.text('Thank you for shopping with GoCart.', rightEdge, pageHeight - 17, { align: 'right' });

    doc.save(`GoCart-invoice-${invoiceNumber.slice(-8)}.pdf`);
};
