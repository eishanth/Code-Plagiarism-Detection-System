from datetime import datetime
from bson import ObjectId

class Submission:
    def __init__(self, db):
        self.collection = db.submissions
    
    def create_submission(self, student_id, filename, code_content, language="python"):
        """Create a new code submission"""
        submission_data = {
            "student_id": ObjectId(student_id),
            "filename": filename,
            "code_content": code_content,
            "language": language,
            "submitted_at": datetime.utcnow(),
            "marks": None,
            "marked_by": None,
            "marked_at": None
        }
        
        result = self.collection.insert_one(submission_data)
        return str(result.inserted_id)
    
    def find_by_student(self, student_id):
        """Find all submissions by a student"""
        return list(self.collection.find({"student_id": ObjectId(student_id)}))
    
    def find_all(self):
        """Find all submissions"""
        return list(self.collection.find())
    
    def find_by_id(self, submission_id):
        """Find submission by ID"""
        return self.collection.find_one({"_id": ObjectId(submission_id)})
    
    def assign_marks(self, submission_id, marks, teacher_id):
        """Assign marks to a submission"""
        result = self.collection.update_one(
            {"_id": ObjectId(submission_id)},
            {
                "$set": {
                    "marks": marks,
                    "marked_by": ObjectId(teacher_id),
                    "marked_at": datetime.utcnow()
                }
            }
        )
        return result.modified_count > 0
