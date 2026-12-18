"""Desktop GUI for uploading a rankings JSON document."""

import json
import os
import queue
import threading
import tkinter as tk
from tkinter import filedialog, ttk

from scripts.upload_rankings import (
    RankingsUploadError,
    load_upload_inputs,
    upload_rankings_json,
)


class RankingsUploadApp:
    def __init__(self, root):
        self.root = root
        self.root.title("Upload National Rankings")
        self.root.minsize(540, 360)
        self.results = queue.Queue()

        self.document_path = tk.StringVar()
        self.url = tk.StringVar(value=os.environ.get("RANKINGS_API_URL", ""))
        self.method = tk.StringVar(value=os.environ.get("RANKINGS_API_METHOD", "POST").upper())
        self.headers = tk.StringVar(value=os.environ.get("RANKINGS_API_HEADERS", "{}"))
        self.show_headers = tk.BooleanVar(value=False)

        content = ttk.Frame(root, padding=16)
        content.grid(sticky="nsew")
        root.columnconfigure(0, weight=1)
        root.rowconfigure(0, weight=1)
        content.columnconfigure(1, weight=1)
        content.rowconfigure(5, weight=1)

        ttk.Label(content, text="RSVCUK rankings JSON export").grid(row=0, column=0, sticky="w", padx=(0, 8), pady=6)
        ttk.Entry(content, textvariable=self.document_path).grid(row=0, column=1, sticky="ew", pady=6)
        ttk.Button(content, text="Browse...", command=self.choose_file).grid(row=0, column=2, padx=(8, 0), pady=6)

        ttk.Label(content, text="API URL").grid(row=1, column=0, sticky="w", padx=(0, 8), pady=6)
        ttk.Entry(content, textvariable=self.url).grid(row=1, column=1, columnspan=2, sticky="ew", pady=6)

        ttk.Label(content, text="Method").grid(row=2, column=0, sticky="w", padx=(0, 8), pady=6)
        ttk.Combobox(
            content,
            textvariable=self.method,
            values=("POST", "PUT", "PATCH"),
            state="readonly",
            width=10,
        ).grid(row=2, column=1, sticky="w", pady=6)

        headers_frame = ttk.Frame(content)
        headers_frame.grid(row=3, column=0, columnspan=3, sticky="ew", pady=6)
        headers_frame.columnconfigure(0, weight=1)
        ttk.Label(headers_frame, text="Custom headers (JSON)").grid(row=0, column=0, sticky="w")
        self.headers_entry = ttk.Entry(
            headers_frame,
            textvariable=self.headers,
            show="*" if not self.show_headers.get() else "",
        )
        self.headers_entry.grid(row=1, column=0, sticky="ew", pady=(4, 0))
        ttk.Checkbutton(
            headers_frame,
            text="Show",
            variable=self.show_headers,
            command=self.toggle_headers_visibility,
        ).grid(row=1, column=1, padx=(8, 0))

        self.status = ttk.Label(content, text="Choose a JSON file and enter the API URL.")
        self.status.grid(row=4, column=0, columnspan=3, sticky="nw", pady=(10, 4))

        self.response = tk.Text(content, height=8, wrap="word", state="disabled")
        self.response.grid(row=5, column=0, columnspan=3, sticky="nsew")

        self.upload_button = ttk.Button(content, text="Upload rankings", command=self.upload)
        self.upload_button.grid(row=6, column=0, columnspan=3, sticky="e", pady=(12, 0))
        root.after(100, self.check_results)

    def choose_file(self):
        selected = filedialog.askopenfilename(
            title="Select RSVCUK rankings JSON export",
            filetypes=(("JSON files", "*.json"), ("All files", "*")),
        )
        if selected:
            self.document_path.set(selected)

    def toggle_headers_visibility(self):
        self.headers_entry.configure(show="" if self.show_headers.get() else "*")

    def set_response(self, text):
        self.response.configure(state="normal")
        self.response.delete("1.0", tk.END)
        self.response.insert("1.0", text)
        self.response.configure(state="disabled")

    def upload(self):
        if not self.document_path.get().strip():
            self.status.configure(text="Select a rankings JSON file.")
            return
        if not self.url.get().strip():
            self.status.configure(text="Enter the API URL.")
            return

        self.upload_button.configure(state="disabled")
        self.status.configure(text="Uploading rankings...")
        self.set_response("")
        threading.Thread(
            target=self.perform_upload,
            args=(
                self.document_path.get(),
                self.url.get(),
                self.method.get(),
                self.headers.get(),
            ),
            daemon=True,
        ).start()

    def perform_upload(self, document_path, url, method, headers_json):
        try:
            document, headers = load_upload_inputs(document_path, headers_json)
            status, body = upload_rankings_json(
                url,
                method,
                document,
                headers=headers,
            )
        except (
            OSError,
            UnicodeDecodeError,
            json.JSONDecodeError,
            ValueError,
            RankingsUploadError,
        ) as error:
            self.results.put((False, str(error)))
        else:
            message = f"Upload succeeded (HTTP {status})."
            self.results.put((True, f"{message}\n\n{body}" if body else message))

    def check_results(self):
        try:
            success, message = self.results.get_nowait()
        except queue.Empty:
            pass
        else:
            self.upload_button.configure(state="normal")
            self.status.configure(text="Upload complete." if success else "Upload failed.")
            self.set_response(message)
        self.root.after(100, self.check_results)


def main():
    root = tk.Tk()
    RankingsUploadApp(root)
    root.mainloop()


if __name__ == "__main__":
    main()
