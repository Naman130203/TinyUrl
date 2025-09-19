from flask import Flask, render_template, request, redirect, jsonify
import string
import random
import json
import os

app = Flask(__name__)

# Simple in-memory storage (use database in production)
url_mapping = {}
DATA_FILE = 'urls.json'

# Load existing URLs from file
def load_urls():
    global url_mapping
    if os.path.exists(DATA_FILE):
        try:
            with open(DATA_FILE, 'r') as f:
                url_mapping = json.load(f)
        except:
            url_mapping = {}

# Save URLs to file
def save_urls():
    with open(DATA_FILE, 'w') as f:
        json.dump(url_mapping, f)

# Generate short code
def generate_short_code(length=6):
    characters = string.ascii_letters + string.digits
    while True:
        short_code = ''.join(random.choice(characters) for _ in range(length))
        if short_code not in url_mapping:
            return short_code

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/shorten', methods=['POST'])
def shorten_url():
    data = request.get_json()
    original_url = data.get('url')
    
    if not original_url:
        return jsonify({'error': 'URL is required'}), 400
    
    # Add http:// if not present
    if not original_url.startswith(('http://', 'https://')):
        original_url = 'http://' + original_url
    
    # Check if URL already exists
    for code, url in url_mapping.items():
        if url == original_url:
            return jsonify({
                'short_url': request.host_url + code,
                'original_url': original_url
            })
    
    # Generate new short code
    short_code = generate_short_code()
    url_mapping[short_code] = original_url
    save_urls()
    
    return jsonify({
        'short_url': request.host_url + short_code,
        'original_url': original_url
    })

@app.route('/stats')
def get_stats():
    return jsonify({
        'total_urls': len(url_mapping),
        'recent_urls': list(url_mapping.items())[-10:]  # Last 10 URLs
    })

@app.route('/<short_code>')
def redirect_url(short_code):
    original_url = url_mapping.get(short_code)
    if original_url:
        return redirect(original_url)
    else:
        return render_template('index.html', error='URL not found'), 404

if __name__ == '__main__':
    load_urls()
    app.run(debug=True)