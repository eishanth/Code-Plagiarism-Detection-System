from flask import Blueprint, request, jsonify, current_app
from flask_jwt_extended import get_jwt_identity
from app.models.submission import Submission
from app.models.plagiarism_result import PlagiarismResult
from app.models.user import User
from app.utils.decorators import teacher_required
from app.services.plagiarism_detector import PlagiarismDetector

teacher_bp = Blueprint('teacher', __name__)

@teacher_bp.route('/submissions', methods=['GET'])
@teacher_required
def get_all_submissions():
    try:
        submission_model = Submission(current_app.db)
        user_model = User(current_app.db)
        
        submissions = submission_model.find_all()
        
        # Format submissions with student details
        formatted_submissions = []
        for submission in submissions:
            student = user_model.find_by_id(str(submission['student_id']))
            
            formatted_submissions.append({
                'id': str(submission['_id']),
                'filename': submission['filename'],
                'language': submission['language'],
                'submitted_at': submission['submitted_at'].isoformat(),
                'marks': submission.get('marks'),
                'marked_at': submission.get('marked_at').isoformat() if submission.get('marked_at') else None,
                'student': {
                    'id': str(student['_id']),
                    'username': student['username'],
                    'email': student['email']
                } if student else None
            })
        
        return jsonify({'submissions': formatted_submissions}), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@teacher_bp.route('/submission/<submission_id>', methods=['GET'])
@teacher_required
def get_submission(submission_id):
    try:
        submission_model = Submission(current_app.db)
        user_model = User(current_app.db)
        
        submission = submission_model.find_by_id(submission_id)
        
        if not submission:
            return jsonify({'error': 'Submission not found'}), 404
        
        student = user_model.find_by_id(str(submission['student_id']))
        
        formatted_submission = {
            'id': str(submission['_id']),
            'filename': submission['filename'],
            'code_content': submission['code_content'],
            'language': submission['language'],
            'submitted_at': submission['submitted_at'].isoformat(),
            'marks': submission.get('marks'),
            'marked_at': submission.get('marked_at').isoformat() if submission.get('marked_at') else None,
            'student': {
                'id': str(student['_id']),
                'username': student['username'],
                'email': student['email']
            } if student else None
        }
        
        return jsonify({'submission': formatted_submission}), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@teacher_bp.route('/submission/<submission_id>/assign-marks', methods=['POST'])
@teacher_required
def assign_marks(submission_id):
    try:
        data = request.get_json()
        marks = data.get('marks')
        
        if marks is None:
            return jsonify({'error': 'Marks are required'}), 400
        
        if not isinstance(marks, (int, float)) or marks < 0:
            return jsonify({'error': 'Marks must be a non-negative number'}), 400
        
        teacher_id = get_jwt_identity()
        submission_model = Submission(current_app.db)
        
        success = submission_model.assign_marks(submission_id, marks, teacher_id)
        
        if not success:
            return jsonify({'error': 'Submission not found'}), 404
        
        return jsonify({'message': 'Marks assigned successfully'}), 200

    except Exception as e:
        return jsonify({'error': str(e)}), 500

@teacher_bp.route('/check-plagiarism', methods=['POST'])
@teacher_required
def check_plagiarism():
    try:
        submission_model = Submission(current_app.db)
        plagiarism_model = PlagiarismResult(current_app.db)

        # Get all submissions
        submissions = submission_model.find_all()

        if len(submissions) < 2:
            return jsonify({'message': 'Need at least 2 submissions to check for plagiarism'}), 400

        # Initialize plagiarism detector
        detector = PlagiarismDetector()

        # Clear existing plagiarism results
        for submission in submissions:
            plagiarism_model.delete_by_submission(str(submission['_id']))

        # Run plagiarism detection
        plagiarism_results = detector.detect_plagiarism(submissions)

        # Store results in database
        stored_results = []
        for result in plagiarism_results:
            result_id = plagiarism_model.create_result(
                submission1_id=result['submission1_id'],
                submission2_id=result['submission2_id'],
                similarity_score=result['similarity_score'],
                moss_report_url=None,  # No longer using MOSS
                matches=result['matches']
            )
            stored_results.append(result_id)

        return jsonify({
            'message': f'Plagiarism check completed. Found {len(plagiarism_results)} potential matches.',
            'results_count': len(plagiarism_results),
            'results': plagiarism_results
        }), 200

    except Exception as e:
        return jsonify({'error': str(e)}), 500

@teacher_bp.route('/plagiarism-results/<submission_id>', methods=['GET'])
@teacher_required
def get_plagiarism_results(submission_id):
    try:
        plagiarism_model = PlagiarismResult(current_app.db)
        results = plagiarism_model.find_by_submission(submission_id)

        formatted_results = []
        for result in results:
            formatted_results.append({
                'id': str(result['_id']),
                'submission1_id': str(result['submission1_id']),
                'submission2_id': str(result['submission2_id']),
                'similarity_score': result['similarity_score'],
                'moss_report_url': result.get('moss_report_url'),
                'matches': result.get('matches', []),
                'checked_at': result['checked_at'].isoformat()
            })

        return jsonify({'results': formatted_results}), 200

    except Exception as e:
        return jsonify({'error': str(e)}), 500

@teacher_bp.route('/plagiarism-results', methods=['GET'])
@teacher_required
def get_all_plagiarism_results():
    try:
        plagiarism_model = PlagiarismResult(current_app.db)
        submission_model = Submission(current_app.db)
        user_model = User(current_app.db)

        results = plagiarism_model.find_all()

        formatted_results = []
        for result in results:
            # Get submission details
            submission1 = submission_model.find_by_id(str(result['submission1_id']))
            submission2 = submission_model.find_by_id(str(result['submission2_id']))

            # Get student details
            student1 = user_model.find_by_id(str(submission1['student_id'])) if submission1 else None
            student2 = user_model.find_by_id(str(submission2['student_id'])) if submission2 else None

            formatted_results.append({
                'id': str(result['_id']),
                'similarity_score': result['similarity_score'],
                'matches': result.get('matches', []),
                'checked_at': result['checked_at'].isoformat(),
                'submission1': {
                    'id': str(submission1['_id']),
                    'filename': submission1['filename'],
                    'student': {
                        'username': student1['username'],
                        'email': student1['email']
                    } if student1 else None
                } if submission1 else None,
                'submission2': {
                    'id': str(submission2['_id']),
                    'filename': submission2['filename'],
                    'student': {
                        'username': student2['username'],
                        'email': student2['email']
                    } if student2 else None
                } if submission2 else None
            })

        return jsonify({'results': formatted_results}), 200

    except Exception as e:
        return jsonify({'error': str(e)}), 500
