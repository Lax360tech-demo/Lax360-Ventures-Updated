
from app.db import check_db_connection

try:
    result = check_db_connection()
    print("DATABASE CONNECTED SUCCESSFULLY!")
    print("Active database:", result)

except Exception as e:
    print("DATABASE CONNECTION FAILED!")
    print(e)
