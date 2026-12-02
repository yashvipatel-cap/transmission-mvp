AI outputs would be in a table format, where each row is a component detection (bounding box) linked to an image URL (asset image). The format would be:
 
image_id
- The URL to the asset image in Silver storage. This row will be repeated since an asset can have multiple components.
 
component_id
- A unique identifier for the row, representing the component (insulator)
 
class
- The predicted failure type (e.g. missing_insulator, broken_insulator, healthy_insultator, etc)
 
bounding_box
- Array in format [x1, y1, x2, y2] indicating the coordinates of the bound box of the component (in pixels)
 
score
- The confidence score from the model, ranges from 0 to 1 (e.g. 0.41, 0.77, etc)