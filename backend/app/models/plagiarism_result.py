from datetime import datetime
from bson import ObjectId

class PlagiarismResult:
    def __init__(self, db):
        self.collection = db.plagiarism_results
    
    def create_result(self, submission1_id, submission2_id, similarity_score, moss_report_url, matches):
        """Create a new plagiarism result"""
        result_data = {
            "submission1_id": ObjectId(submission1_id),
            "submission2_id": ObjectId(submission2_id),
            "similarity_score": similarity_score,
            "moss_report_url": moss_report_url,
            "matches": matches,  # List of matching code segments
            "checked_at": datetime.utcnow()
        }
        
        result = self.collection.insert_one(result_data)
        return str(result.inserted_id)
    
    def find_by_submission(self, submission_id):
        """Find all plagiarism results for a submission"""
        return list(self.collection.find({
            "$or": [
                {"submission1_id": ObjectId(submission_id)},
                {"submission2_id": ObjectId(submission_id)}
            ]
        }))
    
    def find_all(self):
        """Find all plagiarism results"""
        return list(self.collection.find())
    
    def delete_by_submission(self, submission_id):
        """Delete all plagiarism results for a submission"""
        result = self.collection.delete_many({
            "$or": [
                {"submission1_id": ObjectId(submission_id)},
                {"submission2_id": ObjectId(submission_id)}
            ]
        })
        return result.deleted_count
