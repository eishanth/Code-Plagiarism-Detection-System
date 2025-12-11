import ast
import re
import difflib
from typing import List, Dict, Tuple
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity
import numpy as np

class PlagiarismDetector:
    def __init__(self):
        self.similarity_threshold = 0.5  # 50% similarity threshold (lowered for better detection)
        
    def detect_plagiarism(self, submissions: List[Dict]) -> List[Dict]:
        """
        Detect plagiarism among multiple code submissions
        Returns list of plagiarism results with similarity scores
        """
        results = []
        
        for i in range(len(submissions)):
            for j in range(i + 1, len(submissions)):
                submission1 = submissions[i]
                submission2 = submissions[j]
                
                similarity_score = self.calculate_similarity(
                    submission1['code_content'],
                    submission2['code_content'],
                    submission1.get('language', 'python')
                )

                print(f"DEBUG: Similarity between submissions: {similarity_score:.3f}")

                # Always include results above threshold, but also include lower scores for debugging
                if similarity_score >= self.similarity_threshold or similarity_score > 0.3:
                    matches = self.find_similar_blocks(
                        submission1['code_content'],
                        submission2['code_content']
                    )
                    
                    results.append({
                        'submission1_id': str(submission1['_id']),
                        'submission2_id': str(submission2['_id']),
                        'similarity_score': round(similarity_score, 3),
                        'matches': matches,
                        'is_plagiarism': True
                    })
        
        return results
    
    def calculate_similarity(self, code1: str, code2: str, language: str = 'python') -> float:
        """
        Calculate similarity between two code snippets using multiple methods
        """
        # Method 1: Structural similarity (AST-based for Python)
        structural_sim = 0.0
        if language.lower() == 'python':
            structural_sim = self.calculate_ast_similarity(code1, code2)
        
        # Method 2: Text-based similarity (TF-IDF)
        text_sim = self.calculate_text_similarity(code1, code2)
        
        # Method 3: Token-based similarity
        token_sim = self.calculate_token_similarity(code1, code2)
        
        # Method 4: Line-by-line similarity
        line_sim = self.calculate_line_similarity(code1, code2)

        # Method 5: Pattern-based similarity (for simple cases)
        pattern_sim = self.calculate_pattern_similarity(code1, code2)

        # Weighted average of all methods
        weights = [0.25, 0.2, 0.2, 0.15, 0.2]  # AST, Text, Token, Line, Pattern
        similarities = [structural_sim, text_sim, token_sim, line_sim, pattern_sim]

        print(f"DEBUG: Individual similarities - AST: {structural_sim:.3f}, Text: {text_sim:.3f}, Token: {token_sim:.3f}, Line: {line_sim:.3f}, Pattern: {pattern_sim:.3f}")

        final_similarity = sum(w * s for w, s in zip(weights, similarities))
        print(f"DEBUG: Final weighted similarity: {final_similarity:.3f}")
        return min(final_similarity, 1.0)

    def calculate_pattern_similarity(self, code1: str, code2: str) -> float:
        """
        Calculate similarity based on code patterns and structure
        """
        # Normalize both codes to focus on structure
        pattern1 = self.extract_code_pattern(code1)
        pattern2 = self.extract_code_pattern(code2)

        if not pattern1 or not pattern2:
            return 0.0

        # Use sequence matching on the patterns
        matcher = difflib.SequenceMatcher(None, pattern1, pattern2)
        return matcher.ratio()

    def extract_code_pattern(self, code: str) -> str:
        """
        Extract a structural pattern from code by replacing specific elements with placeholders
        """
        # Remove comments
        code = re.sub(r'#.*$', '', code, flags=re.MULTILINE)

        # Replace all identifiers with generic placeholders
        code = re.sub(r'\bdef\s+\w+', 'def FUNC', code)
        code = re.sub(r'\b[a-zA-Z_][a-zA-Z0-9_]*\b', 'ID', code)

        # Replace numbers with placeholder
        code = re.sub(r'\b\d+\b', 'NUM', code)

        # Normalize whitespace
        code = re.sub(r'\s+', ' ', code)

        return code.strip()
    
    def calculate_ast_similarity(self, code1: str, code2: str) -> float:
        """
        Calculate similarity based on Abstract Syntax Tree structure
        """
        try:
            # Parse both code snippets into ASTs
            tree1 = ast.parse(code1)
            tree2 = ast.parse(code2)
            
            # Extract structural features
            features1 = self.extract_ast_features(tree1)
            features2 = self.extract_ast_features(tree2)
            
            # Calculate similarity based on structural features
            common_features = set(features1.keys()) & set(features2.keys())
            if not common_features:
                return 0.0
            
            similarity_sum = 0.0
            for feature in common_features:
                # Normalize by the maximum count
                max_count = max(features1[feature], features2[feature])
                min_count = min(features1[feature], features2[feature])
                if max_count > 0:
                    similarity_sum += min_count / max_count
            
            return similarity_sum / len(common_features) if common_features else 0.0
            
        except (SyntaxError, ValueError):
            # If AST parsing fails, fall back to text similarity
            return self.calculate_text_similarity(code1, code2)
    
    def extract_ast_features(self, tree) -> Dict[str, int]:
        """
        Extract structural features from AST
        """
        features = {}

        for node in ast.walk(tree):
            node_type = type(node).__name__
            features[node_type] = features.get(node_type, 0) + 1

            # Extract specific patterns that indicate similar logic structure
            if isinstance(node, ast.FunctionDef):
                features[f'func_{len(node.args.args)}'] = features.get(f'func_{len(node.args.args)}', 0) + 1
                # Count recursive calls (important for fibonacci-like functions)
                for child in ast.walk(node):
                    if isinstance(child, ast.Call) and isinstance(child.func, ast.Name):
                        features['recursive_call'] = features.get('recursive_call', 0) + 1
            elif isinstance(node, ast.For):
                features['for_loop'] = features.get('for_loop', 0) + 1
            elif isinstance(node, ast.While):
                features['while_loop'] = features.get('while_loop', 0) + 1
            elif isinstance(node, ast.If):
                features['if_statement'] = features.get('if_statement', 0) + 1
            elif isinstance(node, ast.Return):
                features['return_statement'] = features.get('return_statement', 0) + 1
            elif isinstance(node, ast.Compare):
                # Count comparison operations (<=, >=, ==, etc.)
                features['comparison'] = features.get('comparison', 0) + 1
            elif isinstance(node, ast.BinOp):
                # Count binary operations (+, -, *, etc.)
                features['binary_op'] = features.get('binary_op', 0) + 1

        return features
    
    def calculate_text_similarity(self, code1: str, code2: str) -> float:
        """
        Calculate similarity using TF-IDF vectorization
        """
        # Preprocess code
        processed_code1 = self.preprocess_code(code1)
        processed_code2 = self.preprocess_code(code2)
        
        if not processed_code1 or not processed_code2:
            return 0.0
        
        # Create TF-IDF vectors
        vectorizer = TfidfVectorizer(
            token_pattern=r'\b\w+\b',
            lowercase=True,
            stop_words=None
        )
        
        try:
            tfidf_matrix = vectorizer.fit_transform([processed_code1, processed_code2])
            similarity = cosine_similarity(tfidf_matrix[0:1], tfidf_matrix[1:2])[0][0]
            return similarity
        except ValueError:
            return 0.0
    
    def calculate_token_similarity(self, code1: str, code2: str) -> float:
        """
        Calculate similarity based on code tokens
        """
        tokens1 = self.tokenize_code(code1)
        tokens2 = self.tokenize_code(code2)
        
        if not tokens1 or not tokens2:
            return 0.0
        
        # Use sequence matching
        matcher = difflib.SequenceMatcher(None, tokens1, tokens2)
        return matcher.ratio()
    
    def calculate_line_similarity(self, code1: str, code2: str) -> float:
        """
        Calculate similarity based on line-by-line comparison
        """
        lines1 = [line.strip() for line in code1.split('\n') if line.strip()]
        lines2 = [line.strip() for line in code2.split('\n') if line.strip()]
        
        if not lines1 or not lines2:
            return 0.0
        
        matcher = difflib.SequenceMatcher(None, lines1, lines2)
        return matcher.ratio()
    
    def preprocess_code(self, code: str) -> str:
        """
        Preprocess code by removing comments, normalizing whitespace, etc.
        """
        # Remove single-line comments
        code = re.sub(r'#.*$', '', code, flags=re.MULTILINE)

        # Remove multi-line comments (Python docstrings)
        code = re.sub(r'""".*?"""', '', code, flags=re.DOTALL)
        code = re.sub(r"'''.*?'''", '', code, flags=re.DOTALL)

        # Normalize variable names to generic placeholders for better similarity detection
        # This helps detect plagiarism even when variable names are changed
        code = re.sub(r'\bdef\s+\w+\s*\(', 'def FUNC(', code)  # Normalize function names
        code = re.sub(r'\b[a-zA-Z_][a-zA-Z0-9_]*\b(?=\s*[=:])', 'VAR', code)  # Normalize variable assignments

        # Normalize whitespace
        code = re.sub(r'\s+', ' ', code)

        # Remove empty lines
        lines = [line.strip() for line in code.split('\n') if line.strip()]

        return ' '.join(lines)
    
    def tokenize_code(self, code: str) -> List[str]:
        """
        Tokenize code into meaningful tokens
        """
        # Remove comments and normalize
        processed = self.preprocess_code(code)
        
        # Extract tokens (identifiers, keywords, operators, etc.)
        tokens = re.findall(r'\b\w+\b|[+\-*/=<>!&|]+|[(){}[\],;:]', processed)
        
        return tokens
    
    def find_similar_blocks(self, code1: str, code2: str) -> List[Dict]:
        """
        Find specific similar code blocks between two submissions
        """
        lines1 = code1.split('\n')
        lines2 = code2.split('\n')
        
        matches = []
        matcher = difflib.SequenceMatcher(None, lines1, lines2)
        
        for match in matcher.get_matching_blocks():
            if match.size >= 3:  # Only consider blocks of 3+ lines
                matches.append({
                    'code1_start': match.a,
                    'code1_end': match.a + match.size,
                    'code2_start': match.b,
                    'code2_end': match.b + match.size,
                    'matching_lines': match.size,
                    'content': '\n'.join(lines1[match.a:match.a + match.size])
                })
        
        return matches
