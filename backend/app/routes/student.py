from flask import Blueprint, request, jsonify, current_app
from flask_jwt_extended import get_jwt_identity
from app.models.submission import Submission
from app.utils.decorators import student_required

student_bp = Blueprint('student', __name__)

@student_bp.route('/submit', methods=['POST'])
@student_required
def submit_code():
    try:
        data = request.get_json()
        filename = data.get('filename')
        code_content = data.get('code_content')
        language = data.get('language', 'python')
        
        if not all([filename, code_content]):
            return jsonify({'error': 'Filename and code content are required'}), 400
        
        student_id = get_jwt_identity()
        submission_model = Submission(current_app.db)
        
        submission_id = submission_model.create_submission(
            student_id, filename, code_content, language
        )
        
        return jsonify({
            'message': 'Code submitted successfully',
            'submission_id': submission_id
        }), 201
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@student_bp.route('/submissions', methods=['GET'])
@student_required
def get_submissions():
    try:
        student_id = get_jwt_identity()
        submission_model = Submission(current_app.db)
        
        submissions = submission_model.find_by_student(student_id)
        
        # Convert ObjectId to string and format response
        formatted_submissions = []
        for submission in submissions:
            formatted_submissions.append({
                'id': str(submission['_id']),
                'filename': submission['filename'],
                'language': submission['language'],
                'submitted_at': submission['submitted_at'].isoformat(),
                'marks': submission.get('marks'),
                'marked_at': submission.get('marked_at').isoformat() if submission.get('marked_at') else None
            })
        
        return jsonify({'submissions': formatted_submissions}), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@student_bp.route('/submission/<submission_id>', methods=['GET'])
@student_required
def get_submission(submission_id):
    try:
        student_id = get_jwt_identity()
        submission_model = Submission(current_app.db)
        
        submission = submission_model.find_by_id(submission_id)
        
        if not submission:
            return jsonify({'error': 'Submission not found'}), 404
        
        # Check if submission belongs to the student
        if str(submission['student_id']) != student_id:
            return jsonify({'error': 'Access denied'}), 403
        
        formatted_submission = {
            'id': str(submission['_id']),
            'filename': submission['filename'],
            'code_content': submission['code_content'],
            'language': submission['language'],
            'submitted_at': submission['submitted_at'].isoformat(),
            'marks': submission.get('marks'),
            'marked_at': submission.get('marked_at').isoformat() if submission.get('marked_at') else None
        }
        
        return jsonify({'submission': formatted_submission}), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500
