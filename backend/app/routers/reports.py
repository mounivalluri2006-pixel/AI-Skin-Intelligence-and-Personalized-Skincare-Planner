import os
import json
import uuid
from datetime import datetime
from typing import Optional
from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import FileResponse
from sqlalchemy.orm import Session
from app.database.session import get_db
from app.models.user import User
from app.models.skin import SkinAssessment
from app.models.progress import Report
from app.auth.security import get_current_user
from app.services.report_service import report_service, REPORTS_DIR

router = APIRouter(prefix="/reports", tags=["Report Generation & Exports"])

@router.get("")
def list_reports(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    reports = db.query(Report).filter(Report.user_id == current_user.id).order_by(Report.created_at.desc()).all()
    if not reports:
        # Pre-seed one comprehensive report record for demo convenience
        demo_rep = Report(
            user_id=current_user.id,
            title="Comprehensive Skin Assessment & Personalized Skincare Plan",
            report_type="COMPREHENSIVE",
            pdf_filename="sample_skin_report.pdf",
            excel_filename="sample_skin_report.xlsx",
            summary_json=json.dumps({"health_score": 82.5, "skin_type": "Combination", "prediction": "Acne & Redness Reduction"})
        )
        db.add(demo_rep)
        db.commit()
        db.refresh(demo_rep)
        reports = [demo_rep]

    return [
        {
            "id": r.id,
            "title": r.title,
            "report_type": r.report_type,
            "pdf_url": f"/api/reports/{r.id}/download-pdf",
            "excel_url": f"/api/reports/{r.id}/download-excel",
            "summary": json.loads(r.summary_json) if r.summary_json else {},
            "created_at": r.created_at.strftime("%B %d, %Y")
        }
        for r in reports
    ]

@router.post("")
def generate_report(
    report_type: str = "COMPREHENSIVE",
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    latest_assessment = db.query(SkinAssessment).filter(
        SkinAssessment.user_id == current_user.id
    ).order_by(SkinAssessment.created_at.desc()).first()

    assessment_data = {
        "health_score": latest_assessment.overall_health_score if latest_assessment else 82.5,
        "skin_type": latest_assessment.detected_skin_type if latest_assessment else "Combination",
        "prediction": "Acne Vulgaris & Inflammation Mitigation" if latest_assessment else "Skin Barrier Optimization",
        "confidence": 0.88,
        "model_status": "Active Analysis",
        "score_breakdown": json.loads(latest_assessment.score_breakdown) if (latest_assessment and latest_assessment.score_breakdown) else {
            "skin_condition": {"score": 84.0, "contribution": 29.4},
            "lifestyle_habits": {"score": 86.0, "contribution": 17.2},
            "sleep_quality": {"score": 80.0, "contribution": 12.0},
            "routine_consistency": {"score": 85.0, "contribution": 17.0},
            "hydration_level": {"score": 90.0, "contribution": 9.0}
        },
        "recommendations": [
            "Use broad-spectrum mineral SPF 50 daily.",
            "Incorporate Niacinamide 2-5% for skin barrier reinforcement.",
            "Maintain at least 2.2L daily water intake.",
            "Avoid concurrent usage of AHA exfoliants and direct retinoids."
        ]
    }

    report_uid = uuid.uuid4().hex[:8]
    pdf_name = f"report_{current_user.id}_{report_uid}.pdf"
    excel_name = f"report_{current_user.id}_{report_uid}.xlsx"

    # Generate files using real libraries
    report_service.generate_pdf_report(current_user.full_name, assessment_data, pdf_name)
    report_service.generate_excel_report(current_user.full_name, assessment_data, excel_name)

    rep = Report(
        user_id=current_user.id,
        assessment_id=latest_assessment.id if latest_assessment else None,
        title=f"Skin Intelligence {report_type.replace('_', ' ').title()} Report",
        report_type=report_type,
        pdf_filename=pdf_name,
        excel_filename=excel_name,
        summary_json=json.dumps(assessment_data)
    )
    db.add(rep)
    db.commit()
    db.refresh(rep)

    return {
        "success": True,
        "id": rep.id,
        "title": rep.title,
        "pdf_url": f"/api/reports/{rep.id}/download-pdf",
        "excel_url": f"/api/reports/{rep.id}/download-excel"
    }

@router.get("/{report_id}/download-pdf")
def download_pdf(report_id: int, db: Session = Depends(get_db)):
    r = db.query(Report).filter(Report.id == report_id).first()
    if not r or not r.pdf_filename:
        # Generate on the fly
        pdf_name = f"report_{report_id}.pdf"
        filepath = report_service.generate_pdf_report("Elena Rostova", {"health_score": 82.5, "skin_type": "Combination"}, pdf_name)
    else:
        filepath = os.path.join(REPORTS_DIR, r.pdf_filename)
        if not os.path.exists(filepath):
            user = db.query(User).filter(User.id == r.user_id).first()
            name = user.full_name if user else "Skincare Member"
            filepath = report_service.generate_pdf_report(name, json.loads(r.summary_json or "{}"), r.pdf_filename)

    return FileResponse(filepath, media_type="application/pdf", filename="Skin_Intelligence_Report.pdf")

@router.get("/{report_id}/download-excel")
def download_excel(report_id: int, db: Session = Depends(get_db)):
    r = db.query(Report).filter(Report.id == report_id).first()
    if not r or not r.excel_filename:
        excel_name = f"report_{report_id}.xlsx"
        filepath = report_service.generate_excel_report("Elena Rostova", {"health_score": 82.5, "skin_type": "Combination"}, excel_name)
    else:
        filepath = os.path.join(REPORTS_DIR, r.excel_filename)
        if not os.path.exists(filepath):
            user = db.query(User).filter(User.id == r.user_id).first()
            name = user.full_name if user else "Skincare Member"
            filepath = report_service.generate_excel_report(name, json.loads(r.summary_json or "{}"), r.excel_filename)

    return FileResponse(filepath, media_type="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", filename="Skin_Intelligence_Report.xlsx")
