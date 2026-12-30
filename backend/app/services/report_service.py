import os
import json
from app.utils.time_utils import utc_now
from typing import Dict, Any
from reportlab.lib.pagesizes import letter
from reportlab.lib import colors
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, HRFlowable
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
import openpyxl
from openpyxl.styles import Font, Alignment, PatternFill, Border, Side
from app.config import settings

REPORTS_DIR = os.path.join(settings.UPLOAD_DIR, "reports")
os.makedirs(REPORTS_DIR, exist_ok=True)

class ReportService:
    def generate_pdf_report(self, user_name: str, assessment_data: Dict[str, Any], filename: str) -> str:
        filepath = os.path.join(REPORTS_DIR, filename)
        doc = SimpleDocTemplate(
            filepath,
            pagesize=letter,
            rightMargin=36,
            leftMargin=36,
            topMargin=36,
            bottomMargin=36
        )

        styles = getSampleStyleSheet()
        title_style = ParagraphStyle(
            'ReportTitle',
            parent=styles['Heading1'],
            fontName='Helvetica-Bold',
            fontSize=22,
            leading=26,
            textColor=colors.HexColor('#2D312E')
        )
        subtitle_style = ParagraphStyle(
            'ReportSubtitle',
            parent=styles['Normal'],
            fontName='Helvetica',
            fontSize=11,
            leading=15,
            textColor=colors.HexColor('#6B7280')
        )
        section_heading = ParagraphStyle(
            'SectionHeading',
            parent=styles['Heading2'],
            fontName='Helvetica-Bold',
            fontSize=14,
            leading=18,
            textColor=colors.HexColor('#8FA89B'),
            spaceBefore=12,
            spaceAfter=6
        )
        body_style = ParagraphStyle(
            'ReportBody',
            parent=styles['Normal'],
            fontName='Helvetica',
            fontSize=10,
            leading=14,
            textColor=colors.HexColor('#374151')
        )
        disclaimer_style = ParagraphStyle(
            'Disclaimer',
            parent=styles['Italic'],
            fontName='Helvetica-Oblique',
            fontSize=8,
            leading=11,
            textColor=colors.HexColor('#9CA3AF')
        )

        story = []

        # Header
        story.append(Paragraph("AI Skin Intelligence — Comprehensive Skin Report", title_style))
        story.append(Spacer(1, 4))
        story.append(Paragraph(f"Generated for: <b>{user_name}</b> | Assessment Date: {utc_now().strftime('%B %d, %Y')}", subtitle_style))
        story.append(Spacer(1, 10))
        story.append(HRFlowable(width="100%", thickness=1, color=colors.HexColor('#E5E7EB'), spaceBefore=4, spaceAfter=12))

        # Overall Score Summary Box
        health_score = assessment_data.get("health_score", 78.0)
        skin_type = assessment_data.get("skin_type", "Combination")
        prediction = assessment_data.get("prediction", "Evaluated Skin Barrier")

        score_table_data = [
            [
                Paragraph("<b>Overall Skin Health Score</b>", body_style),
                Paragraph(f"<b><font size=16 color='#2E7D32'>{health_score} / 100</font></b>", body_style),
                Paragraph("<b>Detected Skin Type</b>", body_style),
                Paragraph(f"<b>{skin_type}</b>", body_style)
            ],
            [
                Paragraph("<b>Primary Condition Focus</b>", body_style),
                Paragraph(f"{prediction}", body_style),
                Paragraph("<b>Clinical Confidence</b>", body_style),
                Paragraph(f"{int(assessment_data.get('confidence', 0.88) * 100)}%", body_style)
            ]
        ]
        score_table = Table(score_table_data, colWidths=[130, 140, 130, 140])
        score_table.setStyle(TableStyle([
            ('BACKGROUND', (0,0), (-1,-1), colors.HexColor('#FAF8F5')),
            ('PADDING', (0,0), (-1,-1), 8),
            ('BOX', (0,0), (-1,-1), 1, colors.HexColor('#E5E7EB')),
            ('INNERGRID', (0,0), (-1,-1), 0.5, colors.HexColor('#F3F4F6')),
            ('VALIGN', (0,0), (-1,-1), 'MIDDLE'),
        ]))
        story.append(score_table)
        story.append(Spacer(1, 14))

        # Score Breakdown Table
        story.append(Paragraph("Weighted Health Score Components", section_heading))
        breakdown_data = [
            ["Component", "Weight", "Calculated Score", "Contribution to Total"],
            ["Skin Condition Assessment", "35%", f"{assessment_data.get('score_breakdown', {}).get('skin_condition', {}).get('score', 82.0)}/100", f"{assessment_data.get('score_breakdown', {}).get('skin_condition', {}).get('contribution', 28.7)} pts"],
            ["Lifestyle & Habits", "20%", f"{assessment_data.get('score_breakdown', {}).get('lifestyle_habits', {}).get('score', 84.0)}/100", f"{assessment_data.get('score_breakdown', {}).get('lifestyle_habits', {}).get('contribution', 16.8)} pts"],
            ["Sleep Restorative Cycle", "15%", f"{assessment_data.get('score_breakdown', {}).get('sleep_quality', {}).get('score', 78.0)}/100", f"{assessment_data.get('score_breakdown', {}).get('sleep_quality', {}).get('contribution', 11.7)} pts"],
            ["Routine Adherence Consistency", "20%", f"{assessment_data.get('score_breakdown', {}).get('routine_consistency', {}).get('score', 85.0)}/100", f"{assessment_data.get('score_breakdown', {}).get('routine_consistency', {}).get('contribution', 17.0)} pts"],
            ["Hydration Turgor Level", "10%", f"{assessment_data.get('score_breakdown', {}).get('hydration_level', {}).get('score', 90.0)}/100", f"{assessment_data.get('score_breakdown', {}).get('hydration_level', {}).get('contribution', 9.0)} pts"],
        ]
        breakdown_table = Table(breakdown_data, colWidths=[200, 70, 130, 140])
        breakdown_table.setStyle(TableStyle([
            ('BACKGROUND', (0,0), (-1,0), colors.HexColor('#8FA89B')),
            ('TEXTCOLOR', (0,0), (-1,0), colors.white),
            ('FONTNAME', (0,0), (-1,0), 'Helvetica-Bold'),
            ('PADDING', (0,0), (-1,-1), 6),
            ('GRID', (0,0), (-1,-1), 0.5, colors.HexColor('#E5E7EB')),
            ('ROWBACKGROUNDS', (0,1), (-1,-1), [colors.white, colors.HexColor('#F9FAFB')]),
        ]))
        story.append(breakdown_table)
        story.append(Spacer(1, 14))

        # Recommendations
        story.append(Paragraph("Personalized Recommendations & Routine Guidance", section_heading))
        recs = assessment_data.get("recommendations", [
            "Use broad-spectrum mineral SPF 50 daily.",
            "Incorporate Niacinamide 2-5% for skin barrier reinforcement.",
            "Maintain at least 2.2L daily water intake.",
            "Avoid concurrent usage of AHA exfoliants and direct retinoids."
        ])
        for idx, rec in enumerate(recs, 1):
            story.append(Paragraph(f"• <b>Step {idx}:</b> {rec}", body_style))
            story.append(Spacer(1, 3))

        # Legal & Medical Disclaimer
        story.append(Spacer(1, 18))
        story.append(HRFlowable(width="100%", thickness=0.5, color=colors.HexColor('#E5E7EB'), spaceBefore=8, spaceAfter=8))
        story.append(Paragraph(
            "<b>Medical Disclaimer:</b> This platform provides AI-assisted skincare information and personalized planning for educational and wellness purposes. It is not a medical diagnostic tool and does not replace professional medical advice. If you have a persistent, severe, changing, painful, bleeding, or concerning skin condition, consult a qualified dermatologist.",
            disclaimer_style
        ))

        doc.build(story)
        return filepath

    def generate_excel_report(self, user_name: str, assessment_data: Dict[str, Any], filename: str) -> str:
        filepath = os.path.join(REPORTS_DIR, filename)
        wb = openpyxl.Workbook()
        ws = wb.active
        ws.title = "Skin Intelligence Report"

        # Styles
        header_font = Font(name="Calibri", size=14, bold=True, color="FFFFFF")
        sub_font = Font(name="Calibri", size=11, bold=True)
        title_font = Font(name="Calibri", size=16, bold=True, color="1F2937")
        header_fill = PatternFill(start_color="8FA89B", end_color="8FA89B", fill_type="solid")
        card_fill = PatternFill(start_color="F5EFEB", end_color="F5EFEB", fill_type="solid")

        # Title
        ws["A1"] = "AI SKIN INTELLIGENCE & PERSONALIZED SKINCARE PLANNER"
        ws["A1"].font = title_font
        ws["A2"] = f"Report for: {user_name} | Date: {utc_now().strftime('%Y-%m-%d')}"
        ws["A2"].font = Font(name="Calibri", size=11, italic=True)

        # Overview Table
        ws["A4"] = "Metric"
        ws["B4"] = "Value"
        ws["A4"].font = header_font
        ws["B4"].font = header_font
        ws["A4"].fill = header_fill
        ws["B4"].fill = header_fill

        metrics = [
            ("Overall Skin Health Score", f"{assessment_data.get('health_score', 78.0)} / 100"),
            ("Primary Skin Type", assessment_data.get("skin_type", "Combination")),
            ("AI Prediction Focus", assessment_data.get("prediction", "Barrier Assessment")),
            ("AI Confidence", f"{int(assessment_data.get('confidence', 0.88) * 100)}%"),
            ("Analysis Mode", assessment_data.get("model_status", "Active")),
        ]

        row_idx = 5
        for m, val in metrics:
            ws[f"A{row_idx}"] = m
            ws[f"B{row_idx}"] = val
            row_idx += 1

        row_idx += 2
        # Breakdown Table
        ws[f"A{row_idx}"] = "Weighted Component"
        ws[f"B{row_idx}"] = "Weight"
        ws[f"C{row_idx}"] = "Component Score (0-100)"
        ws[f"D{row_idx}"] = "Points Contributed"
        for col in ["A", "B", "C", "D"]:
            ws[f"{col}{row_idx}"].font = header_font
            ws[f"{col}{row_idx}"].fill = header_fill

        components = [
            ("Skin Condition Assessment", "35%", assessment_data.get('score_breakdown', {}).get('skin_condition', {}).get('score', 82.0), assessment_data.get('score_breakdown', {}).get('skin_condition', {}).get('contribution', 28.7)),
            ("Lifestyle Habits", "20%", assessment_data.get('score_breakdown', {}).get('lifestyle_habits', {}).get('score', 84.0), assessment_data.get('score_breakdown', {}).get('lifestyle_habits', {}).get('contribution', 16.8)),
            ("Sleep Quality", "15%", assessment_data.get('score_breakdown', {}).get('sleep_quality', {}).get('score', 78.0), assessment_data.get('score_breakdown', {}).get('sleep_quality', {}).get('contribution', 11.7)),
            ("Routine Consistency", "20%", assessment_data.get('score_breakdown', {}).get('routine_consistency', {}).get('score', 85.0), assessment_data.get('score_breakdown', {}).get('routine_consistency', {}).get('contribution', 17.0)),
            ("Hydration Level", "10%", assessment_data.get('score_breakdown', {}).get('hydration_level', {}).get('score', 90.0), assessment_data.get('score_breakdown', {}).get('hydration_level', {}).get('contribution', 9.0)),
        ]

        row_idx += 1
        for comp, wt, sc, cont in components:
            ws[f"A{row_idx}"] = comp
            ws[f"B{row_idx}"] = wt
            ws[f"C{row_idx}"] = sc
            ws[f"D{row_idx}"] = cont
            row_idx += 1

        # Recommendations
        row_idx += 2
        ws[f"A{row_idx}"] = "Personalized Care Recommendations"
        ws[f"A{row_idx}"].font = sub_font
        row_idx += 1
        for rec in assessment_data.get("recommendations", []):
            ws[f"A{row_idx}"] = f"• {rec}"
            row_idx += 1

        # Disclaimer
        row_idx += 2
        ws[f"A{row_idx}"] = "NOTICE: This report is for educational skincare guidance and does not represent a medical diagnosis."
        ws[f"A{row_idx}"].font = Font(name="Calibri", size=9, italic=True, color="6B7280")

        # Auto-adjust column widths
        for col in ws.columns:
            max_len = max(len(str(cell.value or '')) for cell in col)
            col_letter = col[0].column_letter
            ws.column_dimensions[col_letter].width = max(max_len + 3, 14)

        wb.save(filepath)
        return filepath

report_service = ReportService()
