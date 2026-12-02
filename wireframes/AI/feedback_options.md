For the feedback. We assume the UI would present the images with the boxes pointing the components and their defect/CAV level. If so, they should be able to select the component and mark if the prediction was either:
- Correct (bounding box location and class prediction are okay)
- Wrong Defect (bounding box location okay, predicted defect/CAV level incorrect)
- Wrong (bounding box misplaced where there is no component)
 
Also they should be able to mark a component if it was missed by the model (e.g. an insulator was not detected)