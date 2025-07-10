import re
import dateutil.parser

def normalize_date(date_str):
    """Convert various date formats to YYYY-MM. If only year, use YYYY-01."""
    if not date_str or not isinstance(date_str, str):
        return ''
    try:
        dt = dateutil.parser.parse(date_str, fuzzy=True, default=None)
        if dt:
            return dt.strftime('%Y-%m')
    except Exception:
        # Try to extract year manually
        year_match = re.search(r'(19|20)\d{2}', date_str)
        if year_match:
            return f"{year_match.group(0)}-01"
    return ''
