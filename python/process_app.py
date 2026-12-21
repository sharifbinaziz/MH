# Python example for potential backend processing
# (e.g., if using Cloudflare Workers with Python support or external server)

def process_application(data):
    """Process student application"""
    name = data.get('name', '')
    email = data.get('email', '')
    course = data.get('course', '')
    return {
        'status': 'received',
        'message': f'Application from {name} ({email}) for {course} has been recorded.',
        'timestamp': '2026-12-21'
    }

# Example usage
if __name__ == "__main__":
    sample = {
        'name': 'Tahsin',
        'email': 'tahsin@example.com',
        'course': 'HSC English'
    }
    print(process_application(sample))